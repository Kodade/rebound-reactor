# Rebound Reactor · M9 handoff

[Undertow #26](https://github.com/Kodade/rebound-reactor/issues/26) is the second campaign on main. The latest [v0.6.0 download](../README.md#play-the-release-build) is the reference for Campaign, Endless and existing saves. Run main locally for Undertow.

1. Check the revision against [the plan](PLAN.md) and [design guide](../DESIGN.md). Use Node 24, run `npm ci` and `scripts/accept.sh`, then start `npm run preview`.
2. Follow the [production replay](PLAYTEST.md#production-replay-in-chrome) and [M9 checks](PLAYTEST.md#m9-undertow-checks) at all three sizes. Finish both campaigns, verify nine upgrade picks in each and cross two Endless cycle boundaries. Compare original routes with v0.6.0.
3. Check both phases of all four bosses at both walls, including exposure during a warning. Verify explicit resume, switching modes, retry, nine Best scores and offline migration from v0.6.0.
4. Record automated results separately from hands-on observations and list gaps. Get an independent review of the full branch diff before merge. Keep release and deployment separate.
