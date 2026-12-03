# Architecture

The React dashboard communicates with an Express REST API and Socket.IO server. Demo servers are updated in the backend and broadcast over Socket.IO. Registered real servers accept authenticated metric submissions from the Python `psutil` agent.

The local implementation uses in-memory demo storage. SQLite or PostgreSQL should replace the data structures before deployment. Optimization execution is simulation-only.
