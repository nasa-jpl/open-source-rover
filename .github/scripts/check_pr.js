// Checks that a PR follows .github/CONTRIBUTING.md. Run by .github/workflows/check_pr.yaml.
// It only reads the PR's description, labels and file names. It must never run code from the PR.

const NEEDS_PROOF = 'needs-proof';
const PROOF_ACCEPTED = 'proof-accepted';
const MARKER = '<!-- check-pr -->';
const GUIDE = 'https://github.com/nasa-jpl/open-source-rover/blob/master/.github/CONTRIBUTING.md';
const TEMPLATE = 'https://github.com/nasa-jpl/open-source-rover/blob/master/.github/PULL_REQUEST_TEMPLATE.md?plain=1';
// the rover model that everyone can link to, which by itself doesn't show a change
const REFERENCE_MODEL = 'e4f00b1a3d2edb1a84bbba1c';

const LABELS = {
  [NEEDS_PROOF]: { color: 'd93f0b', description: 'Requires proof that the mechanical change works' },
  [PROOF_ACCEPTED]: { color: '0e8a16', description: 'Maintainers only: proof was accepted or is not needed' },
};

function isMechanical({ filename, status }) {
  if (status === 'removed') return false;
  if (filename === 'parts_list/parts_list.csv') return true;
  if (/^(electrical|examples)\//.test(filename)) return false; // component models, board exports, gallery
  if (/\.(dxf|stl|step|stp|3mf|obj|iges|igs|f3d|scad|sldprt|sldasm)$/i.test(filename)) return true;
  return /^(mechanical|expansion)\/.*\.(svg|pdf|afdesign)$/i.test(filename);
}

function hasProof(text) {
  const onshape = [...text.matchAll(/https:\/\/(?:[\w-]+\.)?onshape\.com\/documents\/([0-9a-f]{24})/gi)];
  if (onshape.some(match => match[1].toLowerCase() !== REFERENCE_MODEL)) return true;
  return [
    /https:\/\/github\.com\/(user-attachments\/assets|[\w.-]+\/[\w.-]+\/assets)\//i, // dragged into the description
    /https:\/\/[\w-]*user-images\.githubusercontent\.com\//i,
    /!\[[^\]]*\]\(\s*<?https?:\/\//i,
    /<(img|image|video)\b[^>]*\bsrc\s*=/i,
    /https?:\/\/(www\.|m\.)?(youtube\.com\/(watch|shorts)|youtu\.be\/|vimeo\.com\/\d)/i,
  ].some(pattern => pattern.test(text));
}

// Text after "**name:**", up to the next heading
function isFilledIn(text, name) {
  const match = text.match(new RegExp(`\\*\\*${name}:?\\*\\*:?([\\s\\S]*?)(?=\\n#{1,6} |$)`, 'i'));
  return Boolean(match && match[1].trim());
}

function evaluate({ body, files, labels, isBot }) {
  const text = (body || '').replace(/\r/g, '').replace(/<!--[\s\S]*?(-->|$)/g, '');
  const mechanicalFiles = files.filter(isMechanical).map(file => file.filename);
  const needsProof = mechanicalFiles.length > 0 || labels.includes(NEEDS_PROOF);
  const problems = [];

  if (needsProof && !labels.includes(PROOF_ACCEPTED) && !hasProof(text)) {
    problems.push(
      'This PR needs **proof that the mechanical change works**. Add photos or video of the actual part fitting on a '
      + 'rover, or a public OnShape link with the part integrated into the rover assembly. A link to the original '
      + 'rover model, DXF overlays, renders or scripts are not proof.');
  }
  const isGallery = files.length > 0 && files.every(file => file.filename.startsWith('examples/'));
  if (!isBot && !isGallery) {
    for (const name of ['Not verified', 'AI use']) {
      if (!isFilledIn(text, name)) {
        problems.push(`**${name}** is missing or empty. Copy the line from the [template](${TEMPLATE}) if needed.`);
      }
    }
  }
  return { mechanicalFiles, problems };
}

async function run({ github, context, core }) {
  const repo = context.repo;
  const number = context.payload.pull_request.number;
  const issue = { ...repo, issue_number: number };

  // Get the current state, the event may be outdated when a job is re-run
  const { data: pr } = await github.rest.pulls.get({ ...repo, pull_number: number });
  const files = await github.paginate(github.rest.pulls.listFiles, { ...repo, pull_number: number, per_page: 100 });
  const labels = pr.labels.map(label => label.name);
  const { mechanicalFiles, problems } = evaluate({ body: pr.body, files, labels, isBot: pr.user.type === 'Bot' });

  if (mechanicalFiles.length > 0) {
    core.info(`Mechanical files:\n${mechanicalFiles.join('\n')}`);
    if (!labels.includes(NEEDS_PROOF)) {
      for (const [name, label] of Object.entries(LABELS)) {
        try {
          await github.rest.issues.createLabel({ ...repo, name, ...label });
        } catch (error) {
          if (error.status !== 422) throw error; // 422: label already exists
        }
      }
      await github.rest.issues.addLabels({ ...issue, labels: [NEEDS_PROOF] });
    }
  }

  const comments = await github.paginate(github.rest.issues.listComments, { ...issue, per_page: 100 });
  const previous = comments.find(c => c.user?.login === 'github-actions[bot]' && c.body.startsWith(MARKER));
  let message = `${MARKER}\nThanks, the description now has everything the automatic check looks for. `
    + 'A maintainer will review the PR, including any proof.';
  if (problems.length > 0) {
    message = `${MARKER}\nThanks for contributing! Before we can review this PR, please **edit its description**:\n\n`
      + problems.map(problem => `* ${problem}`).join('\n')
      + `\n\nSee the [contributing guide](${GUIDE}) for details. This check runs again when you save the description.`;
  }
  if (previous && previous.body !== message) {
    await github.rest.issues.updateComment({ ...repo, comment_id: previous.id, body: message });
  } else if (!previous && problems.length > 0 && !pr.draft) {
    await github.rest.issues.createComment({ ...issue, body: message });
  }

  if (problems.length > 0) core.setFailed(problems.join('\n'));
}

module.exports = { run, evaluate, isMechanical };
