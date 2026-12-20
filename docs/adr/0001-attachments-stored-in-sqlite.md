# Attachments are stored in SQLite, not on disk

The job-applications app stores each Attachment's PDF bytes as a BLOB in its SQLite database, not as files next to it. With everything in one file, a backup is a single consistent snapshot, a permanent delete of an Application removes its Attachments in the same transaction with no orphaned files, and each test run needs only one throwaway database. The cost is a database that grows with the PDFs (a few hundred KB each), which SQLite handles easily at a single user's scale.

## Considered Options

- **Files on disk (`data/attachments/<id>.pdf`) with metadata in the database**: rejected. It lets you browse the PDFs outside the app, but the files and the rows can drift apart (an interrupted delete, a partial restore), and backups and tests would have to handle two stores.
