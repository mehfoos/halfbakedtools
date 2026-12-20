# J1939 rules the code relies on: checklist for the owner's hand check against the SAE standards

Every rule below is "Not yet checked against the SAE standard". One rule per line: rule | where in the code | source
read | SAE document to check it in (named by document only: no SAE text was read, and none is quoted or paraphrased
here; the words are this project's own). Rules marked "tool's choice" are this tool's own decisions, not claims about
the standard; check that the standard does not contradict them.

Sources:
[kernel] Linux kernel Documentation/networking/j1939.rst, commit 1e61db4 (sha256 2e48c57d...), read 20 Dec 2026.
[ktp] Linux kernel net/can/j1939/transport.c, commit 1e61db4 (same file on master, 20 Dec 2026), sha256
08fa56bc2d84ef4575f6c0cd2468443e2211b4d6c8f3e9d0ab21942f8eeb8714. GPL-2.0: facts only, no code taken. An
implementation, not the standard: its values are the Linux stack's.
[kpriv] Linux kernel net/can/j1939/j1939-priv.h, master on 20 Dec 2026, sha256
26a6f08a295de01dbe95ff24bcddd31f23b0dbbdce040fbf9e1bb18c233dfa11 (GPL-2.0, facts only).
[css] CSS Electronics "J1939 Explained - A Simple Intro"; [css73] CSS Electronics "J1939-73 Diagnostics Explained"
(both read 20 Dec 2026 through an automated page summary: quotes must be re-read on the page before going on the site).
[pj] pretty_j1939 at commit 8dcd955 (Apache-2.0; its J1939db.json was never opened). [C] = create_j1939db_json.py,
[D] = da_parsers.py, describe.py and parse.py by name.

## Identifier (j1939.ts splitId)
1. Bits 28-26 priority, bits 7-0 source address | splitId | [kernel] l.156-166, [css] | J1939-21
2. Bit 25 is a reserved bit ([kernel] "R (Reserved)", [css] reserved); only [pj] calls it EDP and puts it in the PGN, and the tool does too | splitId | [kernel] l.170-178, [pj] parse.py l.49, 52 | J1939-21
3. A frame with bit 25 set is marked "reserved bit (bit 25) set; J1939 reading not confirmed" (a * after its PGN in the trace) | RESERVED_BIT_NOTE, ui-j1939 jCellsFrame | tool's choice (no source says how to read such a frame) | J1939-21
4. Bit 24 data page, bits 23-16 PDU format, bits 15-8 PDU specific | splitId | [kernel] l.170-178, [css] | J1939-21
5. PF < 240: PDU1, PS = destination address, not part of the PGN (PGN low byte 0) | splitId | [kernel] l.181-210, [css] | J1939-21
6. PF >= 240: PDU2, PS = group extension, part of the PGN; no destination (broadcast) | splitId | [kernel] l.181-204, [css] | J1939-21
7. A PGN has 18 bits, so at most 0x3FFFF | MAX_PGN | [css] ("18-bit PGN"), [kernel] l.170-178 | J1939-21
8. 0xFF is the global destination address | tp.ts, ui | [css] (global request example), [pj] parse.py l.53, [ktp] broadcast checks l.2103, 2113, 2170 | J1939-21 / J1939-81

## Request and address claim (j1939.ts)
9. Request = PGN 59904 (0xEA00), 3 data bytes, requested PGN least significant byte first | decodeRequest | [css], [pj] describe.py l.1019-1025 | J1939-21
10. Longer request frames: the first 3 bytes are used | decodeRequest | tool's choice, as [pj] l.1020 | J1939-21
11. A requested value above 0x3FFFF is shown as "not a PGN" rather than as a PGN | requestNote, ui | tool's choice | J1939-21
12. Address claim = PGN 0x0EE00 (60928) carrying the 64-bit NAME | PGN_ADDRESS_CLAIM | [kernel] l.887 | J1939-81
13. NAME sent least significant byte first | decodeName | [kernel] l.936; [pj] describe.py l.1451 | J1939-81
14. NAME fields (bit 0 = least significant): identity 0-20, manufacturer 21-31, ECU instance 32-34, function instance 35-39, function 40-47, reserved 48, vehicle system 49-55, vehicle system instance 56-59, industry group 60-62, arbitrary address capable 63 | decodeName | [pj] describe.py l.1453-1488 only | J1939-81
15. Address claims with fewer than 8 data bytes are counted, not read | j1939log.ts | tool's choice | J1939-81

## Transport protocol (tp.ts)
16. Connection management = PGN 60416 (0xEC00), data transfer = PGN 60160 (0xEB00) | PGN_TP_CM, PGN_TP_DT | [css] | J1939-21
17. Only 29-bit classic data frames with exactly these PGNs (DP = 0 and bit 25 = 0) are used; 11-bit, remote, error and CAN FD frames are ignored | TpAssembler.frame | tool's choice ([pj] matches PF only) | J1939-21 / J1939-22
18. Control byte 32 (0x20) = broadcast announce (BAM) | TP_BAM | [css], [pj] describe.py l.1522, [ktp] l.26 | J1939-21
19. Control byte 16 (0x10) = request to send (RTS) | TP_RTS | [pj] l.1522, [ktp] l.23; [css] lists 0x10 | J1939-21
20. Control byte 17 (0x11) = clear to send (CTS) | TP_CTS | [ktp] l.24; [css] lists 0x11 without naming it | J1939-21
21. Control byte 19 (0x13) = end-of-message acknowledgement | TP_EOMA | [pj] l.1538, [ktp] l.25; [css] lists 0x13 | J1939-21
22. Control byte 255 (0xFF) = connection abort | TP_ABORT | [pj] l.1549, [ktp] l.27 | J1939-21
23. BAM and RTS: total size in bytes 2-3 (low first), packet count in byte 4 | cm() | [pj] l.1523-1530, [ktp] l.465-468 | J1939-21
24. Every connection management frame carries the PGN in bytes 6-8, low byte first | cm() | [pj] l.1523-1530, [ktp] l.455-462 | J1939-21
25. When the PGNs of connection management frames are compared, the low byte of a PDU1 PGN is ignored (as the Linux stack does) | pgnKey | [ktp] l.455-462, [kpriv] l.120-124 | J1939-21
26. CTS: byte 2 = number of packets that may be sent, byte 3 = next packet number; 0 packets = a hold | cm(), dt() | [ktp] l.951-953, 1497-1503 | J1939-21
27. End-of-message acknowledgement: size in bytes 2-3, packet count in byte 4 | cm() | [ktp] l.992-995 | J1939-21
28. Abort: reason in byte 2, shown as a raw number (the meanings of the reasons are not taken from any source) | cm() | [ktp] l.712-713 | J1939-21
29. CTS and end-of-message acknowledgement are sent by the receiver to the originator (addresses swapped) | cm() | [css] (the receiver controls the session through CTS), [ktp] l.929-1009 (the receiving side sends them) | J1939-21
30. An abort may be sent by either side; it is used for the open session between the two addresses, either direction, whose PGN it names; if none or both match, it is listed and closes nothing | cm() | [ktp] l.1394 ("2 directions"), l.1307-1361, 1375 | J1939-21
31. A CTS or end-of-message acknowledgement naming another PGN than the open session's is listed, not used, and noted on the session | cm() | [ktp] l.1307-1361, 1410, 1460 | J1939-21
32. An end-of-message acknowledgement whose size or packet count differs from the announce is listed, not used, and noted | cm() | tool's choice, stricter than [ktp] (which only warns about the size, l.1420-1425) | J1939-21
33. A BAM not sent to 0xFF, an RTS sent to 0xFF and an abort sent to 0xFF are listed with the reason and open, close or replace nothing | cm() | [ktp] l.2103, 2113, 2170 | J1939-21
34. Data transfer frame: byte 1 = sequence number 1 to 255, then 7 data bytes | dt() | [css] | J1939-21
35. Only 8-byte transport frames are used; shorter ones are listed | frame() | [css] (sequence byte + 7 data bytes), [pj] (reads bytes 1-8), [ktp] l.1885 | J1939-21
36. At most 255 x 7 = 1785 bytes | tests | [css], [kernel] l.90, [kpriv] l.340 | J1939-21
37. An announce whose size does not fit its packet count (size > 7 x packets), or with 0 packets or 0 bytes, is listed and opens nothing | cm() | tool's choice (arithmetic from rule 34) | J1939-21
38. An announce of fewer than 9 bytes is reassembled, with a note that the Linux stack refuses it | cm() | [kpriv] l.339 | J1939-21
39. More packets announced than the size needs: noted | cm() | tool's choice | J1939-21
40. Unused bytes of the last packet are 0xFF (only noted when not) | close() | [css] | J1939-21
41. Packets must come in order with no gap; a repeat with no CTS before it makes the session out of sequence | dt() | [kernel] l.1106 (a duplicate sequence number is an error) | J1939-21
42. After a CTS the originator may resend earlier packets; the later copy replaces the earlier (noted when the bytes differ) | dt() | [kernel] l.1128 (retransmission requests exist), [pj] (writes each packet at its number's place) | J1939-21
43. A first packet after a CTS other than the one the CTS asked for, or a packet after a hold, is noted (rules 41-42 still decide) | dt() | tool's choice, using rule 26 | J1939-21
44. BAM is complete on its last packet; RTS/CTS on the end-of-message acknowledgement after every packet arrived | dt(), cm() | [pj] l.1538-1548, 1584-1590 | J1939-21
45. An end-of-message acknowledgement before all packets arrived: out of sequence | cm() | tool's choice | J1939-21
46. A new announce on the same channel, source and destination closes an open session ("replaced by a new announce") | cm() | [pj] l.1530 (a new announce overwrites the session) | J1939-21
47. One session per channel, source and destination at a time; different keys run in parallel; the channel is part of the key | session key | [kernel] l.1007-1009; channel: tool's choice | J1939-21
48. The priority of transport frames is not used, and a reassembled message has no priority of its own | tp.ts, ui | tool's choice | J1939-21
49. Time rule: a BAM session with more than 750 ms between two of its frames, or an RTS/CTS session with more than 1250 ms, is closed as "timed out" before the late frame; at the end of the file the same limit is measured to the file's last frame | live(), end() | [ktp] receive timers 750 ms l.1818, 1971 and 1250 ms l.967, 1009, 1492, 1824, 1973 (the Linux stack's values, used as this tool's rule) | J1939-21 (timing)
50. Packet spacing within a BAM (50-200 ms) is not used by the code (test generators only) | - | [css] | J1939-21
51. The extended transport protocol (PGNs 0xC800 / 0xC700) and J1939 on CAN FD are not reassembled | frame() | out of scope (plan D12); PGNs [ktp] l.18-19 | J1939-21 / J1939-22

## DM1 / DM2 (dm.ts, j1939.ts)
52. DM1 = PGN 65226 (0xFECA) | PGN_DM1 | [css73], [pj] describe.py l.1048 | J1939-73
53. DM2 = PGN 65227 (0xFECB), same layout as DM1 | PGN_DM2 | [pj] l.1048 only (number); layout: [css73] for DM1, [pj] decodes both alike | J1939-73
54. Byte 1 = 4 lamp statuses, 2 bits each: malfunction indicator 7-6, red stop 5-4, amber warning 3-2, protect 1-0 | decodeDm | [css73] (malfunction indicator on top; example 0xC7), [pj] l.943-978 | J1939-73
55. Byte 2 = the matching flash fields, same order | decodeDm | [css73] ("matching", malfunction indicator on top); order of the other three inferred | J1939-73
56. Each fault code 4 bytes: SPN low 16 bits in its bytes 1-2 (low first), SPN top 3 bits in bits 7-5 of its byte 3 | decodeDm | [css73], [pj] l.983 | J1939-73
57. FMI = bits 4-0 of the code's byte 3 | decodeDm | [pj] l.984; [css73] (5-bit FMI shares the byte) | J1939-73
58. CM = bit 7 of the code's byte 4; occurrence count = bits 6-0 | decodeDm | [pj] l.985-986 (bit positions); [css73] (1-bit CM, 7-bit OC: widths only) | J1939-73
59. CM = 1: the SPN uses an older layout the message does not identify; the SPN is not shown | decodeDm | [css73] (the SPN may be wrong under CM = 1) | J1939-73
60. CM = 1: the FMI and occurrence count are not shown either (no source read gives their places under CM = 1); the 4 bytes are shown as sent | decodeDm | tool's choice | J1939-73
61. A code of four 0xFF bytes is shown as sent, with no SPN, FMI or count and no claim about its layout | decodeDm | tool's choice | J1939-73
62. Occurrence count 127 = not available (shown as given, not interpreted) | decodeDm | [css73] | J1939-73
63. No fault: all code bytes zero; said as "no active fault codes" for DM1 and "no previously active fault codes" for DM2 (DM2 by rule 53) | decodeDm | [css73] (DM1; example 00 FF 00 00 00 00 FF FF), [pj] l.988 | J1939-73
64. An all-zero code among other codes is kept and noted | decodeDm | tool's choice | J1939-73
65. Single frame with 0 or 1 code: 8 bytes, the last 2 padding (0xFF in the CSS example); other values noted | decodeDm | [css73] | J1939-73
66. A length that is not 2 + 4 x n: the bytes left over are shown, not decoded; fewer than 2 bytes: nothing decoded | decodeDm | tool's choice | J1939-73
67. 2 or more codes are carried by the transport protocol | tp.ts + decodeDm | [css73] | J1939-73 / J1939-21

## Digital Annex reader (annex.ts): how the visitor's own sheet is read
68. Main sheet named "SPNs & PGNs" or "SPs & PGs"; other sheets not read | readDigitalAnnex | [C] l.784-789 | J1939 Digital Annex
69. Header row: within sheet rows 1-10, the first row with PGN and SPN (or SP) column names | readAnnex | [C] l.462-512 (which also accepts other sheets' key names; not here) | J1939 Digital Annex
70. Column names and their order of preference | COLS | [C] l.157-194, 425-442 | J1939 Digital Annex
71. A PGN's details (acronym, label, PG data length, rate) come from its first row | readAnnex | [C] l.196-200 | J1939 Digital Annex
72. SPNs of the transport PGNs 0xEB00, 0xEC00 and 0xE800 are not signals | TRANSPORT_PGNS | [C] l.356-357, parse.py l.26-28 | J1939 Digital Annex / J1939-21
73. Position "B" = byte B (bytes counted from 1); "B.b" = byte B, bit b, bit 1 = least significant | readPosition | [D] l.316-385 | J1939-71 / Digital Annex
74. A list of whole bytes one after another ("4-5", "1,2,3"), or a range of whole bytes whose size matches the length ("1-3" with 24 bits), is one field from the first byte | readPosition | [D] l.370-385 (its code joins only lists that step by one byte; its comment covers ranges) | J1939-71 / Digital Annex
75. Two positions with bits ("2.5,3"): the low part from the first position to the end of its byte, the rest from the start of the next byte; the field must end in the last byte named | readPosition | describe.py l.1422-1445 (two-part split); end check: tool's choice | J1939-71 / Digital Annex
76. One position for a field that does not fit in its byte is refused | readPosition | [D] comment l.335-340 (such fields are written with two values) | J1939-71 / Digital Annex
77. Each strict reading must agree with pretty_j1939's reading of the same cell, or the SPN is not decoded | readPosition, readResolution, readOffset | tool's choice | -
78. Bits of a field run from the least significant up (Intel order) | readAnnex | describe.py l.1384-1418 | J1939-71
79. Values are unsigned | readAnnex | [pj] (no sign handling) | J1939-71
80. Length: a bare number = bits; "N byte(s)" = 8N bits; "N bit(s)"; "Variable", "max N bytes", text with "to", or empty = variable (not decoded) | readLength | [D] l.92-122 | J1939-71 / Digital Annex
81. Resolution "x unit/bit" or "x unit per bit" (x a number or a fraction a/b) = factor x; plain words after "bit" allowed; words about sign, two's complement or offset, brackets or other marks refused | readResolution | [D] l.191-219; refusals: tool's choice | J1939-71 / Digital Annex
82. "x unit/N bits" is decoded only for N = 1 ([pj] reads x/N, but the text may mean x per count of an N-bit field) | readResolution | [D] l.220-224; ambiguity: tool's choice | J1939-71 / Digital Annex
83. "... states", "0 to 255 per byte", "bit-mapped", "binary": raw value, factor 1 | readResolution | [D] l.201-216 | J1939-71 / Digital Annex
84. "ASCII", text fields, "Not defined", "Variant determined", "Data Specific", empty, 0 or below: not decoded | readResolution | tool's choice ([pj] takes 1 or 0) | J1939-71 / Digital Annex
85. "microsiemens/mm", "kW/s": the first word is the factor | readResolution | [D] l.225-230 | J1939-71 / Digital Annex
86. Offset: the number at the start ("-40 deg C" = -40); "manufacturer defined", "not defined", empty = no offset; a scaled value with no offset is not decoded | readOffset | [D] l.251-269; last part: tool's choice | J1939-71 / Digital Annex
87. A comma followed by exactly three digits is a thousands separator ("1,125" = 1125); other commas refused | NUM | [pj] (deletes commas); tool's choice | Digital Annex (number format)
88. Data range "lo to hi unit" gives min and max when its unit matches the units column | readDataRange | [D] l.273-311 | Digital Annex
89. A PG data length "N bytes" bounds the SPNs; otherwise the message length is the end of its last signal | readAnnex | tool's choice | Digital Annex
90. pretty_j1939's hand corrections of particular SPNs are not carried; every row is read by the general rules | readAnnex | tool's choice (owner rule: no SAE-derived data) | Digital Annex
91. An SPN listed more than once in a PGN with different position, length, resolution, offset or units: none of its rows is decoded; identical repeats: used once | readAnnex | tool's choice | Digital Annex
92. SPNs of one PGN whose bits overlap: none of them is decoded (each is listed) | readAnnex | tool's choice | Digital Annex
93. A PG data length that differs between rows of a PGN is treated as not given (listed) | readAnnex | tool's choice | Digital Annex
94. Cell text cleaning: _xHHHH_ escapes to a space, line ends LF, trailing spaces removed, runs of spaces and tabs to one, trimmed; numbers turned to text as Python's str() | cleanText, cellText | [C] l.64-78, 250-277 | - (file format, not SAE)
95. Formula cells with no stored result are read as empty and counted | xlsx.ts, readAnnex | openpyxl 3.1.5 (reads them as empty) | - (file format, not SAE)
