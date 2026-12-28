---
kind: blog
title: "The layers of a Minecraft Bedrock packet"
description: "From network datagrams to fields, each observation point answers a different question."
category: technology
topics: [minecraft, bedrock, protocol, networking, capture]
translationKey: packet-layers
path: /en/posts/the-layers-of-a-bedrock-packet/
date: "2026-12-27"
order: 21
---

## A byte count can belong to several layers

Suppose a report says a packet is 25 bytes long. Does that include the header, compressed content or an entire datagram? Without a boundary, the number tells the reader very little. In Bedrock Engineering Suite, related content may be observed at the socket, library transport, packet and decoded field boundaries. Each representation carries different context.

I start by asking which function returned the bytes. A packet name becomes useful after identifying which assembly, decompression and decoding steps preceded the buffer. The [capture contract](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/capture-format.md) describes the representations and their identifying fields.

## Follow the read path

On a RakNet route, a datagram arrives at the socket with transport metadata. Fragments of a message can arrive separately. After transport reassembly, the Bedrock library processes batches according to the connection state. At the packet boundary, the adapter exposes a packet header and payload. Finally, the codec reads the payload into a field structure.

This is a conceptual diagram. The detailed processing depends on connection state and implementation. Do not use the diagram to guess the contents of a particular buffer. Compare the representation and stage in the event with the adapter documentation. A connection before negotiation may differ from one after subsequent processing has been enabled.

## Writing is not a simple inverse

A structure can be serialized into a packet and placed into a batch. Several packets may share a batch. Transport can split data into multiple datagrams. One packet write therefore need not correspond to one socket write.

On a same-protocol path, the bridge may preserve raw bytes and avoid serializing the decoded tree again. When content must change, a typed write may produce new bytes. Inspect the write mode at the relevant observation and keep the sending direction explicit. An event after a write operation establishes the observed write boundary. It does not establish that the remote application applied the content.

## Separate the two sides of the proxy

The proxy terminates two independent connections. Downstream connects the client to the proxy. Upstream connects the proxy to the server. Data read on one side may be written on the other after a delay. Each side has its own transport state. Use connection ID, hop and direction to separate them, then inspect parent links when available.

A decoded bridge event and an upstream raw event may describe the same logical content. Adding both to a packet total counts it twice. Conversely, looking only upstream can hide a failure during a downstream read. The [proxy decision](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0001-capture-first-terminating-proxy.md) explains why the model retains both sides.

## Header and payload have their own boundaries

A packet header is different from a UDP header. It belongs to the Bedrock packet layer and carries information used to choose a packet type or processing context. In an offline import, the header may be stored in separate metadata while the blob contains only the body. Another recording path may store both header and payload.

Before calculating an offset, inspect the representation and import source. Assuming the first byte of every blob is a packet ID misreads a body without a header. To compare two blobs, normalize them to the same boundary by parsing the header with the appropriate codec. Preserve the original files and document the transformation.

## Why decompressed length differs from wire length

Compression changes size and may combine data. Encryption adds overhead according to the connection mechanism. Fragmentation divides a block into pieces with transport headers. The size of a JSON tree cannot establish UDP bandwidth.

Choose the events for the boundary being measured and state the unit. Packet payload bytes describe content at the packet boundary. Socket byte counts answer a different question and may include repeated writes. If a capture contains only library transport payloads, describe their position after reassembly or before fragmentation. The [datagram observation decision](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/decisions/0023-raknet-datagrams.md) describes a separate opt-in mode.

## Read an illustrative sequence

Imagine sequence 40 records a raw packet, 41 a decode error, 42 an unknown view and 43 raw forwarding timing. These are illustrative events, not a real log. If they share a connection and have appropriate links, the decoded view failed while the raw forwarding path was recorded. Whether the server processed the packet remains unknown.

If sequence 43 belongs to another connection, that conclusion does not follow. Without a parent link, inspect context fields and label any association as an inference. A missing forwarding event also does not establish a drop. The session may have ended, the writer may have failed or the configuration may not record that event kind.

## What do unread bytes establish?

An old codec may read every field it knows and leave bytes unread. Returning an object does not establish that the whole payload was understood. Comparing consumed bytes with body length identifies an unexplained region. Unread bytes may also indicate a wrong codec or a mistaken header boundary.

In the wire-field study, an initial trace associated only 14 of 25 bytes in a SubChunk sample with named fields. The remainder involved elements allocated during reading and an Optional structure. The [byte provenance study](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/wire-fields.md) distinguishes tracer coverage from missing data. To associate bytes with fields, observe the reader position before and after a read operation. Searching a hex string for a value can be ambiguous.

## Sequence and clocks

Sequence numbers define the recorder's committed order. UTC helps compare external logs, while monotonic elapsed time measures intervals within the process. Nanoseconds are decimal strings to avoid precision loss in environments with limited numeric representations.

Do not sort the entire stream by timestamp alone. Events can share a timestamp, and the system clock may be adjusted. Measuring latency across two machines requires knowledge of clock synchronization. Without it, compare intervals within one clock domain and state the limitation.

## When datagrams are enabled

RakNet socket observation is a separate mode. It can record bytes returned from a socket and attempted writes. For split messages, consider connection context, direction, order channel, order index and split ID. A single identifier can recur. Do not combine fragments merely because they are adjacent in a file.

ACK and NACK records describe observations at that protocol layer. A missing ACK in a capture does not prove loss because the observation window may omit the response. For short input or unsupported variants, retain the original bytes and report the parsing limitation. Do not fill missing fields to make a diagram look complete.

## A classification exercise

Consider three measurements in a hypothetical session. A has an 80-byte body, B a 51-byte batch and C two datagrams of 40 and 45 bytes. The figures cannot establish that compression saved exactly 29 bytes on A. Batch B may contain other packets. Each datagram in C has its own header and might contain a fragment of other data.

To solve the exercise, obtain relationships between packets, batches and fragments, along with direction. Without links, report totals separately at each boundary. Adding another packet to a batch changes the ratio without necessarily changing A. A polished chart can tell the wrong story when its counting unit is missing.

## Read offsets without searching for values

Suppose an illustrative payload is six bytes long. A reader consumes a one-byte prefix and then three text bytes, leaving two bytes. Record half-open ranges such as zero to one and one to four. Subtracting the start from the end gives the size of each read. This example is a teaching layout, not the layout of a particular Bedrock packet.

If the same text appears twice, a hex search finds two locations. The reader position identifies which location supplied a field. For a length-prefixed field, include the prefix when the codec's read operation consumes it. If an optional value is absent, do not invent a byte range for the value that was never read.

The wire-field study measures positions before and after reads and associates destinations with actual fields. A temporary variable or an unsupported destination can leave gaps in the map. Keep those gaps visible until more evidence is available. A length alone cannot establish a field name. The study also describes how allocation during reading complicates identifying nested destinations.

## Compare two tools that disagree

First establish that both tools received the same bytes at the same boundary. Record the fixture hash and codec revisions. Check the direction and packet pool selected by each tool. If one tool has already consumed the header while the other has not, a difference at the first offset may come from input preparation.

Compare consumed lengths and field values in order. If values agree but consumed lengths differ, the reader may accept more than one encoding. Check the contract and original fixture before declaring an implementation wrong. Serializing the same value again may choose a different representation. The new bytes cannot establish the original offsets.

A useful discrepancy report identifies the first differing read, its input range, the observed value and the remaining byte count. Keep the original fixture restricted if it contains private data. A small synthetic fixture can often reproduce a codec disagreement without exposing the session that revealed it.

## Test a size hypothesis

To compare transport cost, define a time interval and count only socket observations actually present. Separate reads from writes and attempted writes from successful operations. When retransmission occurs, a datagram count is not an application-message count. State whether headers are included in each total.

Cross-machine latency requires related start and end observations and an account of clock synchronization. If only proxy-local timestamps are available, report the interval measured in the proxy. Calling it client-to-server latency would add a claim that the available timestamps cannot establish.

For a comparison across runs, record the observer configuration as well. Enabling datagram recording adds work and disk traffic. A change in measured duration may reflect instrumentation overhead, network variation or application behavior. Repeat a controlled local fixture where possible and retain the limitations of any comparison with live sessions.

## Hand evidence to an agent

Ask the agent to record representation, stage, direction, connection ID and sequence for each piece of evidence. For a length, specify whether it is a blob size or a data field. To explain a field, use the matching codec revision and identify any unnamed region. Avoid putting sensitive bytes into a public report.

A useful conclusion might say that at the packet boundary the reader consumed part of the payload and left unexplained bytes. Include the sequence and codec revision. The next step is to check a corresponding fixture with a separately reviewed codec. The conclusion gives a concrete verification step while preserving what remains unknown.

For repeated investigations, keep a small ledger of the measurement boundary alongside each result. When a later report introduces a new socket observer, the older packet totals still mean what they originally meant. The ledger prevents a change in instrumentation from being mistaken for a change in protocol behavior. A reviewer can compare like with like or explicitly account for the difference.

## A batch is not a packet

Suppose two packets are placed in one batch. If the batch is compressed together, the final size does not reveal an exact compression cost for each packet. Keep the total at the batch boundary and the packet count at the packet boundary. Measuring the marginal cost of one packet requires a separate experiment with controlled inputs. The result depends on content and compression settings.

For a useful experiment, retain the exact input fixture, codec revision and settings. Run the batch with and without the selected packet. Record both sizes and the processing boundary. The difference describes those two runs. It cannot be treated as a fixed cost for the packet across arbitrary sessions, since other content can affect compression.

## Interpret a counter by direction

A proxy capture may record a read on downstream and a write on upstream. Adding both measures work at two boundaries. That can help estimate proxy load, but it does not measure unique data generated by the client. If the bridge rewrites a packet, even byte equality may disappear. Report counts by hop and direction before combining them.

Consider a hypothetical read of 100 bytes and a write of 100 bytes. A total of 200 describes the two operations. A count of 100 might describe the logical payload if the relationship and equality were established. Neither number alone identifies network overhead. To answer a bandwidth question, inspect the socket observations and define whether the measurement includes headers and repeated attempts.

## Try a fixture with a header

Create a small synthetic fixture with a known header and body. Parse the header with the matching codec and record the start offset of the body. Repeat the comparison with a body-only fixture whose header is stored separately in metadata. The normalized bodies may agree even when the complete blobs differ.

Comparing whole-blob hashes before normalization would correctly report different blobs. It would answer the wrong question if the aim was body equality. Preserve both original hashes and record the normalization procedure. A reviewer can then reproduce the comparison and check whether any bytes were discarded unintentionally.

## Put limits on fragment reconstruction

A split identifier can recur over time. An offline assembler needs connection context, direction and ordering indices in addition to that identifier. Check whether the fragment count is consistent, each index is in range and repeated contents agree. Set memory limits before allocating from a count supplied by input. When evidence is missing or contradictory, report the unresolved group and retain the source.

The [wire-field study](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/wire-fields.md) describes limits on grouping observed fragments. A shared listener is insufficient to establish that a tuple belongs to one connection. Even a complete set of observed indices does not establish delivery at the remote application. Identifier wrap and the recording window remain relevant to interpretation.

## Compare a reader with a writer

A reader can accept input that its corresponding writer would never produce. A successful round trip from a value through the writer and reader tests only the writer's output space. It may miss accepted noncanonical input or fields unknown to the writer. Keep a separate set of byte fixtures for the reader, with expected consumption and values.

For a discrepancy, record the first differing offset, the selected version and the remaining length. Check whether an optional field was present before trying to assign a name to its bytes. When a tracer cannot identify a destination allocated during reading, a gap in its map can be an instrumentation limitation. The [byte provenance study](https://github.com/NhanAZ/BedrockEngineeringSuite/blob/ef2b772f5127dc61883f20b60ae4d615e2c92394/docs/research/wire-fields.md) gives a concrete example involving nested SubChunk data.

## Produce a report someone can check

For each measurement, record layer, representation, direction, connection and sequence range. For a decoded field, record the codec revision and unread byte count. For a delivery claim, identify confirmation at the relevant boundary. A successful socket write does not establish that the application on the other side processed the data.

A compact report might contain a raw packet reference, its byte length, the decoder result and a separate forwarding observation. A reviewer can follow those references without receiving an entire private capture. If the requested conclusion requires a remote application state that was never recorded, identify the missing observation. This gives the next investigator a specific measurement to arrange.

When comparing two reports, check the instrumentation configuration first. A new socket observer changes what can be measured and may add processing cost. Keep old packet-level measurements under their original definitions. Recompute a comparable subset where possible and explain any remaining difference in scope.

## When the log and bytes disagree

Suppose a log shows a default field value while the raw payload has unread bytes. Separate at least three possibilities. The codec may not know a new field, an optional field may genuinely be absent, or the reader may have selected the wrong packet type. Start with the header and version, then follow the actual read operations. If the available evidence cannot distinguish the cases, leave the discrepancy unclassified.

A useful test uses two fixtures that differ only in the presence of the optional field. Record consumed length and reader state for each. If both produce the same JSON tree, check whether the JSON exporter omits optional fields. Identical displayed trees do not establish identical wire data. Preserve fixtures and results so another reviewer can repeat the comparison with the same codec revision.

Similarly, identical bytes in two records do not establish that they are the same send. Content may appear repeatedly while sharing one stored blob. Count event identities in their connection context to measure occurrences. Conversely, different blobs can represent the same value after normalization. Specify whether the comparison concerns bytes, values or behavior.

A minimal discrepancy report can identify the input hash, selected protocol, packet direction, consumed length, remaining length and first differing field. Avoid copying an entire private capture into an issue. If a synthetic fixture reproduces the discrepancy, attach that fixture and explain how it was constructed. When only the original session exhibits the problem, keep its access controlled and describe the missing reproduction conditions.

The distinction also matters for regression tests. A test of exact byte preservation should compare bytes at the same boundary. A test of semantic compatibility should compare the fields required by the contract, including presence where meaningful. A test of a live session needs an observed outcome. Combining all three into a single assertion makes a failure harder to locate.

When reviewing a change, ask which observation would refute the proposed explanation. If a matching codec consumes the entire original body, the old reader's limitation becomes a stronger hypothesis. If both readers leave the same unexplained region, investigate input preparation and protocol selection. Neither result alone identifies the behavior of the remote application.

For a timing example, suppose a read is recorded at 100 ms and a write at 107 ms on the same process clock. The seven millisecond interval covers the time between those observations. It can include processing, queue waits and recording overhead. It is not a measurement of codec CPU time. Separating those components requires measurements at their individual boundaries, expressed in the same units.
