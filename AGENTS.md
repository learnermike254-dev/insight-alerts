# Project conventions
- Website audit interpretation runs only in an authenticated Edge Function; the browser imports JSON reports and renders validated structured results, keeping AI credentials and prompts server-side.
- Audit insights are transient page state, not persisted reports, to avoid retaining customer audit content without a storage requirement.