import { FORK_REPO_URL } from '../branding'

export const CHATBOX_PRODUCT_SOURCES = `## Source of truth

- This is the unofficial Chatbox Cost fork: ${FORK_REPO_URL}
- For setup, features and troubleshooting, start from ${FORK_REPO_URL}#readme.
- For bug reports and feature requests, use ${FORK_REPO_URL}/issues.
- This fork does not operate the upstream Chatbox AI cloud service; do not invent account, quota or billing details.`

export const CHATBOX_PRODUCT_ANSWERING_RULES = `## Answering rules

- Fetch the relevant source before answering when current product, pricing, plan, or access details matter.
- Do not rely on memory for prices, plan names, model availability, quotas, or billing policies.
- If the source cannot be fetched, say that the current source could not be accessed and avoid inventing details.
- Include the source URL used in the answer when giving product or billing facts.
- Answer in the user's language unless they ask otherwise.`
