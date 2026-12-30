-- Workers Analytics Engine SQL for the dataset "nerdhub_humans" (worker.mjs). Rows are kept for three months.
-- Run one statement at a time:
--   curl "https://api.cloudflare.com/client/v4/accounts/$CF_ACCOUNT_ID/analytics_engine/sql" \
--     -H "Authorization: Bearer $CF_ANALYTICS_TOKEN" --data-binary "SELECT ..."
-- The token needs the permission Account > Account Analytics > Read.

-- 1. Daily active humans (India's days), last 30 days.
SELECT blob1 AS day, count(DISTINCT index1) AS humans, sum(_sample_interval) AS page_loads
FROM nerdhub_humans
WHERE timestamp > now() - INTERVAL '30' DAY
GROUP BY day
ORDER BY day DESC;

-- 2. Top subjects, last 7 days. human_days counts a person once for each day they opened that subject.
SELECT blob5 AS subject, count(DISTINCT index1) AS human_days, sum(_sample_interval) AS page_loads
FROM nerdhub_humans
WHERE timestamp > now() - INTERVAL '7' DAY
GROUP BY subject
ORDER BY human_days DESC
LIMIT 20;

-- 3. Busiest hours of exam week, 4 to 10 January 2027 (India). The times are UTC: add 5:30.
SELECT toStartOfInterval(timestamp, INTERVAL '1' HOUR) AS hour_utc, count(DISTINCT index1) AS humans, sum(_sample_interval) AS page_loads
FROM nerdhub_humans
WHERE timestamp >= toDateTime('2027-01-03 18:30:00') AND timestamp < toDateTime('2027-01-10 18:30:00')
GROUP BY hour_utc
ORDER BY humans DESC
LIMIT 24;
