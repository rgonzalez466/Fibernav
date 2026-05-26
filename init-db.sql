-- =========================================================
-- DATABASE
-- =========================================================

CREATE DATABASE fiberplanner;

-- Connect to database before continuing
-- \c fiberplanner

-- =========================================================
-- EXTENSIONS
-- =========================================================

CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pgrouting;
CREATE EXTENSION IF NOT EXISTS vector;

-- =========================================================
-- DROP TABLES (SAFE RE-RUN)
-- =========================================================

DROP TABLE IF EXISTS fiber_line_terminations CASCADE;
DROP TABLE IF EXISTS fiber_segments CASCADE;
DROP TABLE IF EXISTS fiber_lines CASCADE;
DROP TABLE IF EXISTS manholes CASCADE;
DROP TABLE IF EXISTS datacenters CASCADE;

-- =========================================================
-- DATACENTERS
-- =========================================================

CREATE TABLE datacenters (

    id              INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    name            VARCHAR(100) NOT NULL UNIQUE,

    geom            geometry(Point, 4326) NOT NULL

);

-- =========================================================
-- MANHOLES
-- =========================================================

CREATE TABLE manholes (

    id              INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    code            VARCHAR(50) NOT NULL UNIQUE,

    geom            geometry(Point, 4326) NOT NULL

);

-- =========================================================
-- FIBER LINES
-- =========================================================

CREATE TABLE fiber_lines (

    id              INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    name            VARCHAR(100) NOT NULL UNIQUE

);

-- =========================================================
-- FIBER SEGMENTS
-- =========================================================

CREATE TABLE fiber_segments (

    id                  INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    line_id             INTEGER NOT NULL
                        REFERENCES fiber_lines(id)
                        ON DELETE CASCADE,

    start_manhole_id    INTEGER NOT NULL
                        REFERENCES manholes(id),

    end_manhole_id      INTEGER NOT NULL
                        REFERENCES manholes(id),

    source              BIGINT NOT NULL,

    target              BIGINT NOT NULL,

    length_m            NUMERIC(12,2),

    geom                geometry(LineString, 4326) NOT NULL,

    CONSTRAINT chk_not_same_manhole
    CHECK (start_manhole_id <> end_manhole_id)

);

-- =========================================================
-- FIBER TERMINATIONS
-- =========================================================

CREATE TABLE fiber_line_terminations (

    line_id         INTEGER PRIMARY KEY
                    REFERENCES fiber_lines(id)
                    ON DELETE CASCADE,

    datacenter_id   INTEGER NOT NULL
                    REFERENCES datacenters(id)

);

-- =========================================================
-- INDEXES
-- =========================================================

CREATE INDEX idx_datacenters_geom
ON datacenters
USING GIST (geom);

CREATE INDEX idx_manholes_geom
ON manholes
USING GIST (geom);

CREATE INDEX idx_fiber_segments_geom
ON fiber_segments
USING GIST (geom);

CREATE INDEX idx_fiber_segments_source
ON fiber_segments(source);

CREATE INDEX idx_fiber_segments_target
ON fiber_segments(target);

CREATE INDEX idx_fiber_segments_line_id
ON fiber_segments(line_id);

-- =========================================================
-- DATACENTERS
-- =========================================================

INSERT INTO datacenters (name, geom) VALUES

('DC-Jurong',
ST_SetSRID(ST_MakePoint(103.7060, 1.3320),4326)),

('DC-Tuas',
ST_SetSRID(ST_MakePoint(103.6390, 1.2980),4326)),

('DC-Changi',
ST_SetSRID(ST_MakePoint(103.9870, 1.3570),4326)),

('DC-Woodlands',
ST_SetSRID(ST_MakePoint(103.7860, 1.4480),4326)),

('DC-PayaLebar',
ST_SetSRID(ST_MakePoint(103.9150, 1.3530),4326));

-- =========================================================
-- MANHOLES
-- =========================================================

INSERT INTO manholes (code, geom) VALUES

('MH-001', ST_SetSRID(ST_MakePoint(103.7120,1.3290),4326)),
('MH-002', ST_SetSRID(ST_MakePoint(103.7250,1.3350),4326)),
('MH-003', ST_SetSRID(ST_MakePoint(103.7390,1.3400),4326)),
('MH-004', ST_SetSRID(ST_MakePoint(103.7550,1.3460),4326)),
('MH-005', ST_SetSRID(ST_MakePoint(103.7700,1.3510),4326)),
('MH-006', ST_SetSRID(ST_MakePoint(103.7850,1.3570),4326)),
('MH-007', ST_SetSRID(ST_MakePoint(103.8010,1.3610),4326)),
('MH-008', ST_SetSRID(ST_MakePoint(103.8180,1.3640),4326)),
('MH-009', ST_SetSRID(ST_MakePoint(103.8350,1.3660),4326)),
('MH-010', ST_SetSRID(ST_MakePoint(103.8520,1.3680),4326)),
('MH-011', ST_SetSRID(ST_MakePoint(103.8680,1.3650),4326)),
('MH-012', ST_SetSRID(ST_MakePoint(103.8840,1.3600),4326)),
('MH-013', ST_SetSRID(ST_MakePoint(103.9000,1.3560),4326)),
('MH-014', ST_SetSRID(ST_MakePoint(103.9160,1.3520),4326)),
('MH-015', ST_SetSRID(ST_MakePoint(103.9320,1.3490),4326)),
('MH-016', ST_SetSRID(ST_MakePoint(103.9480,1.3470),4326)),
('MH-017', ST_SetSRID(ST_MakePoint(103.9640,1.3500),4326)),
('MH-018', ST_SetSRID(ST_MakePoint(103.9780,1.3550),4326)),
('MH-019', ST_SetSRID(ST_MakePoint(103.7920,1.4200),4326)),
('MH-020', ST_SetSRID(ST_MakePoint(103.8000,1.4320),4326)),
('MH-021', ST_SetSRID(ST_MakePoint(103.7820,1.4420),4326)),
('MH-022', ST_SetSRID(ST_MakePoint(103.7700,1.4380),4326)),
('MH-023', ST_SetSRID(ST_MakePoint(103.7600,1.4280),4326)),
('MH-024', ST_SetSRID(ST_MakePoint(103.7480,1.4180),4326)),
('MH-025', ST_SetSRID(ST_MakePoint(103.7350,1.4050),4326)),
('MH-026', ST_SetSRID(ST_MakePoint(103.7220,1.3920),4326)),
('MH-027', ST_SetSRID(ST_MakePoint(103.7100,1.3780),4326)),
('MH-028', ST_SetSRID(ST_MakePoint(103.6980,1.3650),4326)),
('MH-029', ST_SetSRID(ST_MakePoint(103.6880,1.3500),4326)),
('MH-030', ST_SetSRID(ST_MakePoint(103.6760,1.3360),4326)),

('MH-031', ST_SetSRID(ST_MakePoint(103.8200,1.2900),4326)),
('MH-032', ST_SetSRID(ST_MakePoint(103.8320,1.2980),4326)),
('MH-033', ST_SetSRID(ST_MakePoint(103.8450,1.3050),4326)),
('MH-034', ST_SetSRID(ST_MakePoint(103.8580,1.3120),4326)),
('MH-035', ST_SetSRID(ST_MakePoint(103.8720,1.3200),4326)),
('MH-036', ST_SetSRID(ST_MakePoint(103.8850,1.3280),4326)),
('MH-037', ST_SetSRID(ST_MakePoint(103.8980,1.3360),4326)),
('MH-038', ST_SetSRID(ST_MakePoint(103.9100,1.3440),4326)),
('MH-039', ST_SetSRID(ST_MakePoint(103.9220,1.3520),4326)),
('MH-040', ST_SetSRID(ST_MakePoint(103.9350,1.3600),4326)),

('MH-041', ST_SetSRID(ST_MakePoint(103.7600,1.3000),4326)),
('MH-042', ST_SetSRID(ST_MakePoint(103.7720,1.3080),4326)),
('MH-043', ST_SetSRID(ST_MakePoint(103.7840,1.3160),4326)),
('MH-044', ST_SetSRID(ST_MakePoint(103.7960,1.3240),4326)),
('MH-045', ST_SetSRID(ST_MakePoint(103.8080,1.3320),4326)),

('MH-046', ST_SetSRID(ST_MakePoint(103.7000,1.3900),4326)),
('MH-047', ST_SetSRID(ST_MakePoint(103.7150,1.3980),4326)),
('MH-048', ST_SetSRID(ST_MakePoint(103.7300,1.4060),4326)),
('MH-049', ST_SetSRID(ST_MakePoint(103.7450,1.4140),4326)),
('MH-050', ST_SetSRID(ST_MakePoint(103.7600,1.4220),4326)),

('MH-051', ST_SetSRID(ST_MakePoint(103.8800,1.4100),4326)),
('MH-052', ST_SetSRID(ST_MakePoint(103.8920,1.4180),4326)),
('MH-053', ST_SetSRID(ST_MakePoint(103.9040,1.4260),4326)),
('MH-054', ST_SetSRID(ST_MakePoint(103.9160,1.4340),4326)),
('MH-055', ST_SetSRID(ST_MakePoint(103.9280,1.4420),4326)),

('MH-056', ST_SetSRID(ST_MakePoint(103.8100,1.3800),4326)),
('MH-057', ST_SetSRID(ST_MakePoint(103.8250,1.3900),4326)),
('MH-058', ST_SetSRID(ST_MakePoint(103.8400,1.4000),4326)),
('MH-059', ST_SetSRID(ST_MakePoint(103.8550,1.4100),4326)),
('MH-060', ST_SetSRID(ST_MakePoint(103.8700,1.4200),4326));

-- =========================================================
-- FIBER LINES
-- =========================================================

INSERT INTO fiber_lines (name) VALUES

('FIBER-LINE-A'),
('FIBER-LINE-B'),
('FIBER-LINE-C'),
('FIBER-LINE-D'),
('FIBER-LINE-E'),
('FIBER-LINE-F'),
('FIBER-LINE-G'),
('FIBER-LINE-H'),
('FIBER-LINE-I'),
('FIBER-LINE-J'),
('FIBER-LINE-K'),
('FIBER-LINE-L');

-- =========================================================
-- FIBER TERMINATIONS
-- =========================================================

INSERT INTO fiber_line_terminations
(line_id, datacenter_id)
VALUES

(1,1),
(2,2),
(3,3),
(4,4),
(5,5),
(6,3),
(7,1),
(8,2),
(9,3),
(10,4),
(11,5),
(12,1);

-- =========================================================
-- ALL FIBER SEGMENTS
-- =========================================================

INSERT INTO fiber_segments
(
line_id,
start_manhole_id,
end_manhole_id,
source,
target,
length_m,
geom
)
VALUES

-- =====================================================
-- LINE A
-- =====================================================

(1,1,2,1,2,1500,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.7120,1.3290),
ST_MakePoint(103.7250,1.3350)),4326)),

(1,2,3,2,3,1600,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.7250,1.3350),
ST_MakePoint(103.7390,1.3400)),4326)),

(1,3,4,3,4,1700,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.7390,1.3400),
ST_MakePoint(103.7550,1.3460)),4326)),

-- =====================================================
-- LINE B
-- =====================================================

(2,30,29,30,29,1800,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.6760,1.3360),
ST_MakePoint(103.6880,1.3500)),4326)),

(2,29,28,29,28,1700,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.6880,1.3500),
ST_MakePoint(103.6980,1.3650)),4326)),

(2,28,27,28,27,1650,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.6980,1.3650),
ST_MakePoint(103.7100,1.3780)),4326)),

-- =====================================================
-- LINE C
-- =====================================================

(3,10,11,10,11,1400,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.8520,1.3680),
ST_MakePoint(103.8680,1.3650)),4326)),

(3,11,12,11,12,1500,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.8680,1.3650),
ST_MakePoint(103.8840,1.3600)),4326)),

(3,12,13,12,13,1550,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.8840,1.3600),
ST_MakePoint(103.9000,1.3560)),4326)),

(3,13,14,13,14,1200,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.9000,1.3560),
ST_MakePoint(103.9160,1.3520)),4326)),

(3,14,15,14,15,1300,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.9160,1.3520),
ST_MakePoint(103.9320,1.3490)),4326)),

(3,15,16,15,16,1400,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.9320,1.3490),
ST_MakePoint(103.9480,1.3470)),4326)),

(3,16,17,16,17,1500,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.9480,1.3470),
ST_MakePoint(103.9640,1.3500)),4326)),

(3,17,18,17,18,1450,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.9640,1.3500),
ST_MakePoint(103.9780,1.3550)),4326)),

-- =====================================================
-- LINE D
-- =====================================================

(4,19,20,19,20,1600,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.7920,1.4200),
ST_MakePoint(103.8000,1.4320)),4326)),

(4,20,21,20,21,1550,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.8000,1.4320),
ST_MakePoint(103.7820,1.4420)),4326)),

(4,21,22,21,22,1500,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.7820,1.4420),
ST_MakePoint(103.7700,1.4380)),4326)),

(4,22,23,22,23,1450,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.7700,1.4380),
ST_MakePoint(103.7600,1.4280)),4326)),

-- =====================================================
-- LINE E
-- =====================================================

(5,6,7,6,7,1200,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.7850,1.3570),
ST_MakePoint(103.8010,1.3610)),4326)),

(5,7,8,7,8,1300,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.8010,1.3610),
ST_MakePoint(103.8180,1.3640)),4326)),

(5,8,9,8,9,1350,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.8180,1.3640),
ST_MakePoint(103.8350,1.3660)),4326)),

(5,9,10,9,10,1400,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.8350,1.3660),
ST_MakePoint(103.8520,1.3680)),4326)),

-- =====================================================
-- LINE F
-- =====================================================

(6,4,5,4,5,1250,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.7550,1.3460),
ST_MakePoint(103.7700,1.3510)),4326)),

(6,5,6,5,6,1200,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.7700,1.3510),
ST_MakePoint(103.7850,1.3570)),4326)),

(6,6,7,6,7,1200,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.7850,1.3570),
ST_MakePoint(103.8010,1.3610)),4326)),

(6,7,10,7,10,4200,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.8010,1.3610),
ST_MakePoint(103.8520,1.3680)),4326)),

-- =====================================================
-- LINE G
-- =====================================================

(7,31,32,31,32,1200,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.8200,1.2900),
ST_MakePoint(103.8320,1.2980)),4326)),

(7,32,33,32,33,1200,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.8320,1.2980),
ST_MakePoint(103.8450,1.3050)),4326)),

(7,33,7,33,7,1800,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.8450,1.3050),
ST_MakePoint(103.8010,1.3610)),4326)),

(7,7,10,7,10,2200,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.8010,1.3610),
ST_MakePoint(103.8520,1.3680)),4326)),

-- =====================================================
-- LINE H
-- =====================================================

(8,34,35,34,35,1200,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.8580,1.3120),
ST_MakePoint(103.8720,1.3200)),4326)),

(8,35,36,35,36,1200,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.8720,1.3200),
ST_MakePoint(103.8850,1.3280)),4326)),

(8,36,14,36,14,2400,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.8850,1.3280),
ST_MakePoint(103.9160,1.3520)),4326)),

-- =====================================================
-- LINE I
-- =====================================================

(9,41,42,41,42,1100,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.7600,1.3000),
ST_MakePoint(103.7720,1.3080)),4326)),

(9,42,43,42,43,1100,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.7720,1.3080),
ST_MakePoint(103.7840,1.3160)),4326)),

(9,43,44,43,44,1100,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.7840,1.3160),
ST_MakePoint(103.7960,1.3240)),4326)),

(9,44,21,44,21,4000,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.7960,1.3240),
ST_MakePoint(103.7820,1.4420)),4326)),

-- =====================================================
-- LINE J
-- =====================================================

(10,46,47,46,47,1300,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.7000,1.3900),
ST_MakePoint(103.7150,1.3980)),4326)),

(10,47,48,47,48,1300,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.7150,1.3980),
ST_MakePoint(103.7300,1.4060)),4326)),

(10,48,5,48,5,3000,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.7300,1.4060),
ST_MakePoint(103.7700,1.3510)),4326)),

(10,5,6,5,6,1200,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.7700,1.3510),
ST_MakePoint(103.7850,1.3570)),4326)),

-- =====================================================
-- LINE K
-- =====================================================

(11,51,52,51,52,1100,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.8800,1.4100),
ST_MakePoint(103.8920,1.4180)),4326)),

(11,52,53,52,53,1100,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.8920,1.4180),
ST_MakePoint(103.9040,1.4260)),4326)),

(11,53,17,53,17,4200,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.9040,1.4260),
ST_MakePoint(103.9640,1.3500)),4326)),

-- =====================================================
-- LINE L
-- =====================================================

(12,56,57,56,57,1200,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.8100,1.3800),
ST_MakePoint(103.8250,1.3900)),4326)),

(12,57,58,57,58,1200,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.8250,1.3900),
ST_MakePoint(103.8400,1.4000)),4326)),

(12,58,59,58,59,1200,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.8400,1.4000),
ST_MakePoint(103.8550,1.4100)),4326)),

(12,59,8,59,8,3500,
ST_SetSRID(ST_MakeLine(
ST_MakePoint(103.8550,1.4100),
ST_MakePoint(103.8180,1.3640)),4326));


