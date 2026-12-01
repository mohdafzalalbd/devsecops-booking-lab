# Security model for the learning lab

| Control | What it checks or protects | Where it runs |
| --- | --- | --- |
| Unit/API tests | Booking validation, one-time slot booking, and health response behavior | Pull request and main branch |
| CodeQL (SAST) | Source-code patterns that may lead to security bugs | Separate code-scanning workflow |
| `npm audit` (SCA) | Known advisories in locked npm dependencies; this starter has no third-party runtime dependencies | Pull request and main branch |
| Trivy filesystem scan | Dependency/image-related issues, repository misconfiguration, and detected secrets | Pull request and main branch |
| Gitleaks | Secret-like values in the Git history/changes | Pull request and main branch |
| Trivy image scan | OS packages and application libraries in the built image | Before any deployment |
| OWASP ZAP baseline (DAST) | Passive checks against the running disposable web app | After image build, before deployment |
| AWS Systems Manager | Private administrative access to the jump server without opening inbound SSH | Operator workstation to AWS |
| Container restrictions | Non-root user, read-only root filesystem, dropped Linux capabilities, and resource limits | Jump-server demo container |

## Secret boundaries

- The current app has no real credentials and must use fictional booking details only.
- GitHub Actions should receive only the permissions each workflow needs. The validation workflow has repository read access and no AWS credentials.
- When AWS deployment is automated, authenticate the workflow with OIDC and an IAM role constrained to the repository, branch, and environment. Do not add long-lived AWS access keys to GitHub secrets.
- Secrets required by a future running app belong in AWS Secrets Manager and should be fetched at runtime using the app's workload identity. Do not bake values into the image, Terraform state, workflow logs, or source.
- HashiCorp Vault will be a later comparison exercise for centralized policy and short-lived/dynamic credentials; it is not needed for this first AWS-only lab.

## Known learning limitations

The API has no authentication, durable database, rate limiting, or real personal-data controls. The image has no database dependency yet, so `npm audit` currently demonstrates the SCA stage but reports an empty third-party dependency set. These limits are intentional for the first small milestone and must be addressed before any real service or student data.

