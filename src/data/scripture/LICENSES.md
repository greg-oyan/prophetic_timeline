# Scripture sources

The English excerpts in `passages.json` are from the **World English Bible Classic (eng-web)**, published by eBible.org and dedicated to the public domain. “World English Bible” is an eBible.org trademark; the wording in the verse extract is unchanged.

- [Publisher’s translation and licensing page](https://ebible.org/find/details.php?id=eng-web)
- [Publisher’s downloadable verse-per-line archive](https://ebible.org/Scriptures/eng-web_vpl.zip), member `eng-web_vpl.txt`
- Downloaded archive SHA-256: `e6566e52e81e0ac6737a6a0252d4fd15bafdf042116515d335b41d699e36a6ab`. This URL serves the publisher’s current release and may later return a different version.

Only the verse lines referenced by the candidate connections are committed. To regenerate the extract from the repository root:

```sh
tmpdir=$(mktemp -d)
curl -fsSL https://ebible.org/Scriptures/eng-web_vpl.zip -o "$tmpdir/eng-web_vpl.zip"
unzip -p "$tmpdir/eng-web_vpl.zip" eng-web_vpl.txt > "$tmpdir/eng-web_vpl.txt"
node src/data/scripture/extract-passages.js "$tmpdir/eng-web_vpl.txt"
rm "$tmpdir/eng-web_vpl.txt" "$tmpdir/eng-web_vpl.zip"
rmdir "$tmpdir"
```

No Hebrew or Greek text is distributed in this extract.
