# Contributing

Thanks for helping improve the Open Source Rover! People spend real money and 100+ hours building from this
repository, so a wrong hole, part number or instruction is costly. That is why we ask for proof that a change works.

This repository holds the hardware design and build docs. Rover software lives in
[osr-rover-code](https://github.com/nasa-jpl/osr-rover-code).

## Musts

PRs that don't meet these will be sent back or closed.

1. **Prove that mechanical changes work.** See [Mechanical changes](#mechanical-changes).
2. **Validate it yourself.** Don't submit a fix and ask the maintainers to find out whether it works.
3. **Say what you did and did not verify.** Never claim or imply a build, fit check or test that didn't happen.
4. **Keep each PR to one topic**, without unrelated files or reformatting. Check the diff for accidental deletions.
5. **Don't edit generated files by hand.** Edit their source and regenerate them, see [Parts list](#parts-list) and
   [Electrical changes](#electrical-changes).

### Mechanical changes

This covers anything that affects how parts fit, move or carry load: laser cut and 3D printed files, hole sizes and
positions, part or fastener substitutions, spacers, and assembly steps that change the resulting assembly.

Include **at least one** of these in the PR description:

* **Physical proof:** photos or video of the actual part, made from the files in the PR, installed on a rover and
  fitting with the parts around it. If the part moves or carries load, show it doing so.
* **OnShape proof:** a link to an OnShape document, viewable by anyone with the link, with the changed part integrated
  into the rover assembly. Start from a copy of the
  [rover model](https://cad.onshape.com/documents/e4f00b1a3d2edb1a84bbba1c/w/8ab8f394324bcc586236ef5d/e/9191e5ad2a70f387b419bc55).
  Add a screenshot showing the clearance to neighboring parts, including screw heads, nuts and standoffs.

The geometry in the PR must match what you show. These are useful extras, but are **not proof** on their own:

* overlays, renders or dimension tables made from the DXF/SVG/STL files
* scripts checking that contours are closed or that only the intended geometry changed
* datasheet dimensions, calculations, or an explanation of why it should fit

If you can't provide proof yet, open or comment on an [issue](https://github.com/nasa-jpl/open-source-rover/issues)
with your idea instead of opening a PR.

### Automatic check

The `check_pr` check reads your PR description. It fails if "Not verified" or "AI use" is missing or empty (gallery
entries are exempt), or if a PR that changes CAD files or `parts_list/parts_list.csv` has no photo, video or OnShape
link. Edit the description to run it again. Passing only means that something was provided: a maintainer still judges
whether it proves the change works.

For maintainers: add the `needs-proof` label to require proof on any other PR, such as changed assembly steps. Add
`proof-accepted` to waive it, for example when only a link was fixed.

### AI-assisted contributions

AI tools are welcome, unvalidated AI output is not. We receive many generated fixes that look plausible but that
nobody has tried.

* You are responsible for the change. Read every line, and be able to explain it and answer review questions yourself.
* Check facts such as part numbers, dimensions, quantities and software versions against the repository or the
  manufacturer.
* An AI's own checks or review don't replace the proof above.
* Please mention in the PR that you used AI, and for what.

## Recommendations

* Look for existing issues and PRs first. For big changes, such as a new top-level directory, a default part swap or a
  new tool, open an issue to agree on the approach and on who will maintain it.
* Solve a problem that builders actually have. Experience from your own build is the most valuable thing you can
  contribute. Generic quickstarts, troubleshooting tips or reworded text rarely help.
* Prefer small, frequent PRs. They are easier to review and don't hold each other up.
* Explain the problem, the change and how you verified it. Link the issue (`Closes #123`).
* Sync with `master` before opening the PR, so you pick up CI fixes and avoid conflicts.

## Guidelines by type of change

### Laser cut parts

* Update the DXF **and** the SVG in `mechanical/body/laser_cut_parts`, and the PDF if it is affected. Keep them identical
  in geometry.
* Mention changes that builders will notice in the changelog of that folder's README.

### Parts list

`parts_list/README.md` is generated. Edit the sources instead:

| File | Contents |
| --- | --- |
| `parts_list/parts_list.csv` | mechanical parts |
| `parts_list/digikey_bom.csv` | most electrical parts |
| `parts_list/extra_parts.md` | everything else |

Then regenerate and commit the result. CI fails if it is out of date:

    cd parts_list
    python3 csv_to_md.py

* When swapping a part, also update the assembly instructions and images that use it, and the counts in
  `parts_list/screws.md`.
* Check that links work, that the part is available, and that quantities match the instructions.
* Substituting a mechanical part requires [proof](#mechanical-changes). Fixing a dead link to the same part does not.

### Electrical changes

* Describe how you verified the change: ERC/DRC results, measurements, or a board that you had made and tested. Say so
  if the board has not been fabricated.
* Include a screenshot of the changed area, since KiCad diffs are hard to read.
* Don't move the board files to a different major KiCad version without agreeing on it first.
* Keep the schematic, layout, BOM and silkscreen version consistent. Regenerate the gerbers, images and schematic PDF
  with the scripts in
  [`documentation/utilities`](../electrical/pcb/control_board/documentation/README_documentation.md).
* Wiring diagrams are generated with WireViz: change the YAML in `electrical/wiring/wireviz` together with the image.

### Documentation

* Write for someone building a rover for the first time. Use the same part names as the parts list, and link parts and
  tools where they are first used.
* Image paths should be relative so they display correctly in a local preview. Commit every image you reference, and
  update references when you rename one.
* Use clear photos or OnShape screenshots. Leave out unused images and editable sources of annotated images.
* Document only the latest version and delete what is outdated. Git history and releases cover older versions.
* Link new pages from a relevant README, and preview your changes (see [Building the site](#building-the-site)).

### Builders' gallery and expansions

* To show off your rover, follow the
  [gallery instructions](../examples/README.md#instructions-for-adding-your-build). Copy someone's section, don't
  replace it! Gallery entries don't need the proof described above.
* Optional add-ons go in `expansion/<name>/` with their own README, images and models, and a link in
  [expansion/README.md](../expansion/README.md). Show that they work on a rover, as for any mechanical change.

## Formatting

Contributors should configure their editor to use Unix line endings (`LF`).

If you’re on a Windows machine and your editor is not correctly using Unix line endings,
consider using [Git's `core.autocrlf`](https://git-scm.com/book/en/v2/Customizing-Git-Git-Configuration#_core_autocrlf) setting.
On a Windows machine, set it to true — this converts LF endings into CRLF when you check out code:

    git config core.autocrlf true

## Building the site

The site is built with [MkDocs](https://www.mkdocs.org/) and the
[readthedocs](https://www.mkdocs.org/user-guide/choosing-your-theme/#readthedocs) theme.

Clone the git repo. The `--depth 1` flag will clone just the most recent revision.

    git clone --depth 1 https://github.com/nasa-jpl/open-source-rover.git

You may build the site locally to preview your changes.

    python -m venv .venv
    source ./.venv/bin/activate
    pip install -U pip
    pip install -r requirements.txt
    mkdocs serve

And point your browser to http://127.0.0.1:8000/.
