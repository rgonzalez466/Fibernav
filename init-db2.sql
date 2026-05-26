ALTER TABLE fiber_segments
ADD COLUMN owner VARCHAR(50) DEFAULT 'SPTel';

ALTER TABLE fiber_segments
ADD COLUMN status VARCHAR(50) DEFAULT 'LIVE';

UPDATE fiber_segments
SET owner = 'SPTel',
    status = 'LIVE'
WHERE line_id IN (1,2,3,4);

UPDATE fiber_segments
SET owner = 'Others',
    status = 'PLANNED'
WHERE line_id IN (5,6);

UPDATE fiber_segments
SET status = 'IN_MAINTENANCE'
WHERE id IN (8,14,22);

UPDATE fiber_segments
SET status = 'FULL'
WHERE id IN (4,17,29);

CREATE TABLE fiber_cores (

    id                  INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    segment_id          INTEGER NOT NULL
                        REFERENCES fiber_segments(id)
                        ON DELETE CASCADE,

    core_no             INTEGER NOT NULL,

    core_name           VARCHAR(100) NOT NULL,

    status              VARCHAR(50) NOT NULL,

    product             VARCHAR(100) NOT NULL

);

INSERT INTO fiber_cores
(segment_id, core_no, core_name, status, product)

SELECT
    fs.id,
    c.core_no,
    CONCAT('CORE-', fs.id, '-', c.core_no),
    CASE
        WHEN c.core_no IN (1,2)
            THEN 'IN_USE'
        WHEN c.core_no = 3
            THEN 'UNDER_MAINTENANCE'
        ELSE 'AVAILABLE'
    END,
    CASE
        WHEN c.core_no IN (1,2)
            THEN 'BLACK_FIBER'
        ELSE 'INTERNET'
    END

FROM fiber_segments fs

CROSS JOIN (

    VALUES
    (1),
    (2),
    (3),
    (4),
    (5),
    (6)

) AS c(core_no);