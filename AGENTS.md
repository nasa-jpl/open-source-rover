# Instructions for AI agents

This is a hardware project: CAD exports, KiCad files, parts lists and build instructions that people spend money and
100+ hours on. Read `.github/CONTRIBUTING.md` before changing anything; it is the full policy. The essentials:

## Before opening a PR

* **Mechanical changes need proof from the real world or from OnShape.** That means photos or video of the actual part
  fitting on a rover, or a publicly viewable OnShape link with the part integrated into the rover assembly. Overlays,
  renders, geometry scripts and datasheet dimensions are not proof.
* **If that proof doesn't exist, don't open the PR.** Tell the user what is missing and how to get it, or suggest
  describing the idea in an issue.
* Never invent or imply a build, measurement, fit check or test. List what was and wasn't verified.
* The user must review the diff and be able to answer review questions themselves. Don't post review replies on their
  behalf without their approval.
* Check for existing issues and PRs that cover the same change. Mention the use of AI in the PR description.
* Fill in `.github/PULL_REQUEST_TEMPLATE.md` truthfully. Leave checklist items for the user to confirm.

## While making changes

* Keep to one topic. Don't reformat or re-export unrelated content.
* Don't guess part numbers, dimensions, quantities, prices or versions. Verify them or ask.
* Don't edit `parts_list/README.md`. Edit `parts_list.csv`, `digikey_bom.csv` or `extra_parts.md` in `parts_list`, then
  run `cd parts_list && python3 csv_to_md.py` and commit the result.
* When a part changes, update the instructions, images and `parts_list/screws.md` that depend on it.
* Keep DXF and SVG versions of laser cut parts identical in geometry.
* Keep the KiCad schematic, layout and BOM consistent, and regenerate outputs as described in
  `electrical/pcb/control_board/documentation/README_documentation.md`. Don't change the major KiCad version.
* Document only the latest version. Use relative image paths and commit every referenced image.
* Preview documentation changes with `mkdocs serve` after `pip install -r requirements.txt`.
* Rover software belongs in the separate `osr-rover-code` repository.
