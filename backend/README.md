erDiagram

    DATACENTERS {
        int id PK
        varchar name
        geometry geom
    }

    MANHOLES {
        int id PK
        varchar code
        geometry geom
    }

    FIBER_LINES {
        int id PK
        varchar name
    }

    FIBER_SEGMENTS {
        int id PK
        int line_id FK
        int start_manhole_id FK
        int end_manhole_id FK
        bigint source
        bigint target
        numeric length_m
        geometry geom
    }

    FIBER_LINE_TERMINATIONS {
        int line_id PK,FK
        int datacenter_id FK
    }

    FIBER_LINES ||--o{ FIBER_SEGMENTS : contains

    MANHOLES ||--o{ FIBER_SEGMENTS : start_manhole
    MANHOLES ||--o{ FIBER_SEGMENTS : end_manhole

    DATACENTERS ||--o{ FIBER_LINE_TERMINATIONS : terminates
    FIBER_LINES ||--|| FIBER_LINE_TERMINATIONS : terminates_at