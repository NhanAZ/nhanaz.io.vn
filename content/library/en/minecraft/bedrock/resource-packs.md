---
path: /en/library/minecraft/bedrock/resource-packs/
kind: wiki
title: "Resource packs in Bedrock"
description: "Resource pack negotiation and what each observation establishes."
category: technology
topics: [minecraft, bedrock, protocol]
translationKey: bedrock-resource-packs
order: 25
---

## Resource packs in a Bedrock session

A resource pack supplies assets a client may need when entering a world. During a session, the server can send a list of packs, download information and stack order. Saving an archive establishes only part of the flow. To establish session completion, inspect responses, the stack and the next initialization milestone.

This page follows the pinned BES contract. The [resource-pack documentation](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/resource-packs.md) separates download, storage and forwarding paths. For historical captures, check the version before applying newer fields.

## Offer and stack

ResourcePacksInfo describes the initial offer. ResourcePackStack describes the later stack. They are separate packets and may have different flags and metadata under the contract. Do not populate every stack field from the offer's flag.

Retain identity, version, size and order for each entry. A display name is not a sufficient key. If an entry repeats, preserve the wire repetition and inspect the implementation's behavior. Deduplicating the list without evidence can change the observation.

## Chunk and URL paths

A pack can be downloaded through session chunks or have an advertised URL. BES has a per-connection URL cache for suitable offers. It fetches only URLs from the current fully decoded offer. A malformed packet or one with unread trailing data must not trigger an auxiliary fetch.

After download, validate archive identity, version and size against the offer under the contract. A local size bound and body limit apply even when Content-Length is absent or wrong. A failed URL download may lead to the library's chunk fallback. Record the URL error and fallback outcome separately.

## Size boundaries

Advertised size is a value supplied by the sender. It does not establish the received byte count. Bound the reader before writing a temporary file, track actual bytes and check stream completion. The BES documentation gives a 512 MiB local URL safety bound and also limits the body to the accepted advertised size.

If the stream fails after a complete ZIP has arrived, a successful parse cannot establish successful transport. Check copy and close errors before parsing. The [stream failure review](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/capture-failure-review-2026-10-18.md) records the reproducing fixture and limits of the historical session claim.

## A proxy serves two sides

The proxy receives upstream packs and serves the downstream client. The upstream URL is not forwarded as a downstream download endpoint in the documented BES path. The proxy prepares an archive-backed copy to serve through its connection. Offer metadata can be retained, but entries must match packs the listener can actually serve.

When preserving raw offer bytes, the implementation checks the prepared payload for equivalence under the contract. If it must rebuild the offer, record the changed part. Matching display names do not establish byte equality between offers.

## Completion order

In a normal proxy session, BES retains the validated upstream stack and waits for downstream pack exchange before sending the upstream completion response. World startup then resumes. This avoids leaving an already active upstream world waiting while the downstream client is still loading packs.

A historical OP SMP session retained seven archives and received Disconnect before downstream spawn. A later audit records tests at a particular runtime with deferred completion. This does not make every pack failure the same race. The [ordering decision](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0014-defer-upstream-pack-completion.md) and [runtime audit](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/audits/AUDIT-0226-deferred-pack-live-validation.md) define the scope.

## Original and decrypted archives

An encrypted pack has an original archive and may have a derived decrypted result when enabled and sufficient information is available. Keep them separate. A decrypted hash does not replace the original archive hash. Content keys and contents manifests can be sensitive.

A key cannot be inferred merely because the archive exists. An older capture missing connection material does not become decryptable simply by using a newer tool. Record missing keys, unsupported formats or decryption failures according to the evidence.

## Capture import

BedrockPackArchive reads a closed native capture under its contract. It verifies the capture and finds derived archives and manifests through parent sequence relationships. A failed capture may pass verify and still be ineligible for this importer. Portable export can preserve a failed session.

An offline conversion from another format does not automatically establish equivalent pack or key provenance. Do not treat opaque cache bytes as a complete pack. Keep the source unchanged and report unmapped data. The [importer README](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/cmd/bedrock-pack-archive/README.md) describes commands and limits.

## Safe extraction

ZIP paths are untrusted input. Check paths escaping the output directory, symlinks, duplicate entries and conflicting manifests under the importer contract. Do not extract into a directory containing important data. Use a dedicated private output root and the documented single-writer model.

A name and hash can permit reuse of an imported directory. Reuse does not verify every existing file. For independent verification, use a fresh output root and compare its index with the source archive. A directory name is not integrity evidence.

## Read the index

The index records source capture, sequence, hop, pack identity, ZIP hash and paths. The hash may identify a selected plaintext derivative. Inspect provenance to distinguish it from the encrypted archive. A pack may occur in several sessions while each occurrence needs its own provenance.

If names match and hashes differ, do not merge by name. If hashes match, the hashed content agrees under that check. It does not establish the same download or server. Retain the index rows needed for history.

## Report completion at each stage

A report can separate offered packs, retained archives, decrypted packs and spawn. The denominator must match the offer and hop. The number of files in a directory does not count packs applied by the client. On failure, record the last milestone and source error.

A packs-only session intentionally stops before spawn. A release check requiring spawn and clean closure needs more evidence. The [validation process](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/validation.md) defines those milestones for its scope.

## A missing archive

Suppose an offer has three entries and only two archives are retained. Check whether the missing entry used a URL or chunks, whether the stream failed and whether fallback was accepted. If the session closed before completion, keep the incomplete status. Do not create an empty archive to match the count.

If all three archives exist but the session closed before spawn, inspect completion order and connection state. The third archive is not necessarily defective. A controlled ordering test can distinguish the hypotheses.

## Handoff

Record source revision, capture, hop, pack identity, archive status and derivative provenance. Keep keys, tokens and pack contents in authorized storage. A public report needs sanitized evidence and a controlled reference path.

Technical access does not grant permission to redistribute assets. Check rights before downloading, retaining or sharing them. The [responsible-use scope](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/legal-and-responsible-use.md) records the project's boundaries.

## Interpret offer and stack flags

ResourcePacksInfo contains metadata for presenting the offer, including a required flag and other properties. ResourcePackStack is a later message with its own contract, including stack order, base game version and flags. Compare corresponding fields. A different flag value is not automatically an error when the contract does not require equality.

An older Hive negotiation note lacks a source capture available for independent review. Its historical flag observation remains unverified. For a code decision, use traceable evidence or a controlled fixture. The [negotiation note](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/resource-pack-negotiation.md) explicitly records this limitation.

## Validate a URL before fetching

An advertised URL does not establish permission to fetch arbitrary addresses. The documented cache processes URLs from the current offer after the entire packet decodes with no trailing bytes. Check the HTTP or HTTPS scheme and host. The request uses the session context so cancellation can stop an in-flight fetch.

Enforce the body limit while reading. Content-Length can be missing or wrong. Compare actual size, UUID and version with the offered entry. If the URL fails, retain the original warning and observe the fallback path. Do not substitute a guessed endpoint.

## A pack state matrix

For each entry, track the offer, URL or chunk source, download result, retained archive, decryption status and completion response. A URL may fail and a later chunk fallback may succeed. Keeping only the final status loses evidence needed to explain the initial failure.

Suppose an offer contains A and B. A succeeds by URL. B's URL fails but its chunks complete. The report has two archives and one URL failure followed by successful fallback. If B does not complete, the archive count is one. Neither count establishes the spawn milestone.

## Preserve stack order

Pack order can affect how a client applies resources. When the proxy prepares the downstream offer, include the archives it can serve. In the documented path, the upstream URL is not passed through as the downstream client's download endpoint.

The later stack is a separate boundary. BES retains known fields and can reuse raw bytes when the prepared payload is equivalent and the protocol matches. A changed payload may use typed serialization. Check order, flags and metadata separately, and record intentional changes.

## Diagnose completion order

In the normal proxy path, the upstream stack is validated while the completion response remains unsent. The listener serves the downstream first. After downstream exchange completes, upstream world startup resumes. This orders the two paths without synthesizing gameplay responses.

If downstream closes during loading, check that the paused state is released without sending an incorrect completion. If upstream closes first, retain the error on that hop. A fixture should control milestones with signals rather than sleeps. The historical audit does not establish a universal timeout for all servers.

## Read the archive import index

An import uses a closed native capture and a dedicated output root. Before extraction, the tool verifies the capture and finds artifacts through parent sequences. An encrypted pack requires the appropriate derived artifacts from the original connection. The importer cannot recover a key missing from an old capture.

The append-only index records source, hop, sequence, pack, hash and paths. The selected ZIP hash may identify a plaintext derivative. Compare the correct representation. Reusing a directory by name and hash does not verify every existing file. Use fresh output for an independent check.

## Test a synthetic archive

Create a small ZIP with a valid manifest and self-created content. Add fixtures with an escaping path, symlink and duplicate entry. The importer should reject unsafe input under its contract without writing outside the output root. Check remaining files after failure as well as the exit status.

For conflicting manifests, check the importer's selection and conflict rules. Do not select the first file returned by the filesystem. Keep the source unchanged and use a separate temporary output directory for each case.

## Report missing data

A failed capture may pass integrity verification while remaining ineligible for an importer requiring closed status. These are different contracts. To retain a failed session, use an appropriate export path and preserve its original status. Do not edit the manifest to make the importer accept it.

When a decrypted archive is absent, distinguish an unencrypted pack, disabled derivation, missing material and a decryption error. Do not publish keys or sensitive contents manifests. A public report can use sanitized identities and hashes that are authorized for sharing.

## Distinguish download from application

If the server sent a stack but the client has not reported completion, inspect the last milestone on each hop. The archive may be downloaded while downstream is still processing it. Even after a completion response, a later initialization milestone is needed to establish spawn. A transport ACK cannot replace the pack-level response.

Build a table by entry and milestone, then identify the first interval without confirmation. If a URL failed and fallback succeeded, retain both outcomes. If archives are complete and the session closed, inspect exchange order and connection errors. The last file in a directory is not necessarily the cause of closure.

For a repeatable review, include the exact producer revision and the source of each count. An archive index can contain several entries for different sessions or hops. Filter to the intended capture before comparing it with an offer. Otherwise a previous successful download can make a current incomplete session appear complete.

## Packs-only mode

Packs-only performs upstream login and pack exchange, then closes at a defined boundary. The documentation places that boundary after stack acceptance and flushing the completion response. It does not request spawn. A passing packs-only report fits a download question and does not establish world initialization.

Listener and downstream transfer options cannot be combined with this mode under the CLI contract. Choose a private capture path and protect authentication data. If a supported decrypted derivative is required, enable it during the session. An offline import cannot recover material that was never retained.

## Convenience copies and source data

The artifacts directory can contain ZIP copies named using hashes. The folder writer copies existing bytes; it does not fetch assets or decrypt packs. Copies are independent files rather than hard links to source blobs. Editing a convenience copy should not change the original capture.

During a running session, the background reader can lag behind network traffic. Wait for recorder closure and artifact completion before treating the index as final. An open status after an interrupted process does not establish that the folders finished. The [session folder contract](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/session-artifacts.md) describes this lag and status.

## Derived artifacts and parent links

For a supported format, contents-manifest and decrypted-archive events refer to the original archive through parent sequence. A decrypted manifest can contain per-file keys and needs sensitive handling. Public event metadata does not need to disclose those keys.

A derived ZIP may preserve selected plaintext metadata while decrypting declared files under the contract. Do not check encrypted archive bytes against the derived ZIP hash. If a decrypt error is reported, retain the original archive and limitation. A derivation error does not automatically mean the network session failed.

## Import a closed capture

The example reads a closed native capture. Replace the paths with private directories under your control. Prefer a fresh output root and one writer under the importer contract.

~~~powershell
.\bin\bedrock-pack-archive.exe archive --capture .\captures\example --output .\private-output
~~~

Afterward, inspect the index and exit status. An entry may reuse a directory. For an independent verification, import into fresh output and compare files against the selected archive. A directory name is not a substitute for checking content. Do not place pack contents in a public report.

## ZIP paths are input

An entry can attempt to escape the output root or duplicate another entry. The importer checks paths, entry types and manifest conflicts under its contract. Unsafe paths and symlinks need rejection. Use synthetic fixtures to test these cases without extracting a real pack.

After a failure, inspect temporary files and index state. A partial extraction should not be reported as complete. Do not run multiple writers against a reused output unless the contract supports it. For data that must be retained, create a new export and compare separately.

## A three-pack report

Suppose a hop offers three packs, retains two archives and lacks a decrypted result for one encrypted archive. Report three offers, two archives, the decryption status of each and the final session milestone. The number of plaintext ZIPs is not the number of offers.

If the next hop uses the same display name, retain identity and source by hop. A shared UUID or name does not establish identical bytes across downloads. Compare the appropriate hash and version and record differences. Do not merge a partial result from one hop into another.

## Check producer and consumer compatibility

A producer can retain an archive under a valid capture schema while an importer rejects the generator or version. Test the version gate separately from ZIP parsing. The paired fixture should preserve root and nested manifests, ordering, source references and selected bytes. A new accepted version does not justify accepting unreviewed versions.

When a capture is converted from another format, its generator and provenance differ. A byte sequence in an imported cache does not establish a native archive event or the corresponding key. Report unsupported mappings and keep the original input intact.

## Review a failure without another download

Start with the existing capture's manifest and relevant resource events. Follow the parent relationship from a derived artifact to its archive. Check whether the failure was in URL retrieval, chunk fallback, archive validation or later decryption. Each failure belongs to a different stage.

If the original HTTP body was not retained, a ZIP parser error cannot establish why it was malformed. A synthetic local stream test can establish a reader defect without contacting the server. Retain the uncertainty about the historical session even after correcting that defect.

A useful handoff includes the sequence and status of the first failure, later fallback outcome and last session milestone. This allows a reviewer to distinguish a recovered URL failure from a session that never reached world startup.

## Verify a derived ZIP

For the documented supported format, the decrypted result is a separate ZIP. Some plaintext metadata is retained, while the decrypted contents manifest is stored separately because it can contain keys. Do not assume the derivative contains the same entries as the encrypted archive. Check which files are copied, decrypted or omitted under the contract.

A synthetic fixture can contain a root manifest, a metadata file and a file declared for processing. Compare metadata bytes between outputs, check the derived file against the fixture and confirm that the parent sequence refers to the original archive. On a decryption error, retain the source and warning. Do not overwrite the original archive to simplify the reader.

For a concrete review, take one archive event and follow its parent relationships to the relevant offer and derived artifacts where those links exist. Verify the selected ZIP hash against the actual file used for extraction. Keep the encrypted source hash separately. If an index includes a reused directory, that reuse does not establish a new download or verify every current file in the directory. A fresh output root makes an independent content comparison easier.

For a public issue, report only the sanitized stage and status needed to explain the defect. An archive index may contain paths, server information and sensitive provenance. Keep the original under authorized access and avoid including contents-manifest keys in logs or examples.
