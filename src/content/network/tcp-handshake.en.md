## Why do we need a three-way handshake?

Before sending data, each TCP endpoint needs to learn the other's initial sequence number. The client sends a `SYN` first. The server replies with `SYN + ACK`, acknowledging the client's sequence number and sending its own. Finally, the client sends an `ACK` to acknowledge the server's sequence number.

When the second segment arrives, the client knows the server received its `SYN` and has learned the server's initial sequence number. The server remains in `SYN-RECEIVED` until the final `ACK` arrives, then moves to `ESTABLISHED`.

## How do you read Seq and Ack?

`Seq` is the sequence number carried by the segment. `Ack` is the next sequence number the sender expects to receive from the other endpoint. It is valid when the `ACK` flag is set. Each endpoint maintains its own sequence number space.

1. The client sends `SYN` with `Seq = 1000`.
2. The server replies with `SYN + ACK`, `Seq = 5000`, and `Ack = 1001`.
3. The client sends `ACK` with `Seq = 1001` and `Ack = 5001`.

A `SYN` consumes one sequence number even when it carries no application data. The final `ACK` carries no data and consumes no sequence number, so the client's first data byte still starts at `1001`.

Further reading: [Connection establishment in RFC 9293](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.5).
