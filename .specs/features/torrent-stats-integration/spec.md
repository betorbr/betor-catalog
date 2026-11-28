# Torrent Stats Integration Specification

**Approved**: 2026-11-02 - user: "approved"

## Problem Statement

The catalog needs to display real-time live torrent statistics (highest seed count and highest peer count across trackers) fetched dynamically from the torrent-stats API (`https://torrent-stats.dgls.me/torrents/{hash}`) for each catalog item.

## Goals

- [ ] Implement robust `extractInfoHash(item)` utility to extract info hashes from items.
- [ ] Render `data-torrent-stats` attribute on catalog items with the extracted info hash.
- [ ] Implement a generalized frontend script in `src/static/torrent-stats.js` that queries the torrent-stats API for each item and updates `data-torrent-stats-high-seeds` and `data-torrent-stats-high-peers` elements.
- [ ] Include the torrent-stats script in base layout.

## Out of Scope

- Backend scraping or worker task execution (handled by external torrent-stats service).

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
|----------------------|----------------|-----------|------------|
| Fallback behavior on API failure | Retain existing static seed/peer values if API fails or returns no stats | Graceful degradation | y |

---

## User Stories

### P1: Torrent Stats Client Integration ⭐ MVP

**User Story**: As a catalog user, I want to see up-to-date highest seed and peer counts for torrents so that I know the availability of each torrent.

**Why P1**: Core feature requested.

**Acceptance Criteria**:

1. The `extractInfoHash` function SHALL correctly extract the 40-character hex or 32-character base32 info hash from `item.magnet_xt`, `item.download_path`, `item.magnet_uri`, or related properties.
2. The item component SHALL render `data-torrent-stats="{hash}"` with the extracted info hash.
3. WHEN the page loads, the torrent stats script SHALL find all elements with `data-torrent-stats` attribute and fetch data from `https://torrent-stats.dgls.me/torrents/{hash}`.
4. WHEN torrent stats data is successfully fetched, the script SHALL calculate the maximum `seeds` and maximum `peers` from `tracker_stats` and update the text content of descendant elements with `data-torrent-stats-high-seeds` and `data-torrent-stats-high-peers`.
5. IF the API request fails or returns no tracker stats, THEN the system SHALL preserve existing fallback values gracefully.

**Independent Test**: Verify `extractInfoHash` with unit tests and test client script behavior.

---

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
|----------------|-------|-------|--------|
| TSTATS-01 | P1: Torrent Stats Client Integration | Execute | Pending |
| TSTATS-02 | P1: Torrent Stats Client Integration | Execute | Pending |
| TSTATS-03 | P1: Torrent Stats Client Integration | Execute | Pending |
| TSTATS-04 | P1: Torrent Stats Client Integration | Execute | Pending |
| TSTATS-05 | P1: Torrent Stats Client Integration | Execute | Pending |

## Sources

- https://torrent-stats.dgls.me/openapi.json
