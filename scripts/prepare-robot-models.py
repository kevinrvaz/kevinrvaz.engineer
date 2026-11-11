"""Package a source URDF and its visual STL meshes for the portfolio.

Usage: python3 scripts/prepare-robot-models.py path/to/robot.urdf public/models/robot
Physics elements are omitted. Meshes are losslessly gzip compressed; transforms,
joints, and geometry are preserved. Run once per model when updating source assets.
"""
from pathlib import Path
import argparse
import gzip
import xml.etree.ElementTree as ET

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('source', type=Path)
parser.add_argument('destination', type=Path)
args = parser.parse_args()
tree = ET.parse(args.source)
for link in tree.getroot().findall('link'):
    for element in list(link):
        if element.tag in ('collision', 'inertial'):
            link.remove(element)
written = set()
for mesh in tree.findall('.//mesh'):
    relative = mesh.attrib['filename'].replace('package://', '')
    output = args.destination / (relative + '.gz')
    if output not in written:
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_bytes(gzip.compress((args.source.parent / relative).read_bytes(), mtime=0))
        written.add(output)
    mesh.set('filename', relative + '.gz')
tree.write(args.destination / 'robot.urdf', encoding='utf-8', xml_declaration=True)
print(f'Packaged {len(written)} visual meshes into {args.destination}')
