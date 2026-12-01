# Credentials and secrets: where each one belongs

## Three different jobs

| Need | Recommended place for this lab | Example |
| --- | --- | --- |
| CI platform needs to authenticate to a service | CI platform's native credential store or OIDC | Jenkins folder credential; GitHub environment; GitLab protected variable |
| CI job needs temporary AWS permissions | OIDC-federated IAM role | GitHub Actions assumes a short-lived AWS role; no long-lived AWS access key in CI |
| Running app needs a database/API secret | AWS Secrets Manager, fetched at runtime with workload identity | Future EKS app retrieves its database credential; never bake it into the image |
| Central, dynamic secrets across systems | HashiCorp Vault, when its policies/dynamic leases add value | Short-lived database credentials or shared multi-platform secret policies |

Masking helps prevent accidental log output; it does not make a secret safe from untrusted pipeline code or a compromised runner. Do not make production secrets available to pull-request code from forks. Keep permissions scoped to the smallest job, folder, project, and environment that needs them.

## Platform map

| Platform | Native store | Typical use in this lab |
| --- | --- | --- |
| GitHub Actions | Repository, organization, and Environment secrets/variables | Keep environment-specific deployment settings scoped to protected `dev`, `staging`, or `production` environments. Use `GITHUB_TOKEN` with minimum workflow permissions. |
| GitLab CI | CI/CD variables (masked, protected, or file type) and supported external secret integrations | Keep protected variables available only on protected refs/environments; use job `id_tokens` to obtain short-lived AWS/Vault access. |
| Jenkins | Credentials plugin, preferably scoped to a folder/job | Bind a credential only around the step that needs it; an agent running on AWS can use its instance/task role rather than an access key. |

The examples in this repository do not use a real secret. The current app has no database or external API credentials.

## AWS OIDC flow (future deployment job)

```text
CI job requests an OIDC token
  → AWS IAM validates issuer, audience, and repo/environment subject
  → IAM role returns short-lived AWS credentials
  → job uses only the allowed ECR/SSM/Secrets Manager actions
```

For GitHub Actions, grant `id-token: write` only to the deploy job. Configure the AWS role trust relationship to accept only the repository and intended Environment subject, then attach narrowly scoped permissions. Add reviewers/branch restrictions to production Environment. Treat the role ARN as an identifier, not as a password; the security boundary is the OIDC trust policy and role permissions.

For GitLab, use `id_tokens` with the audience expected by AWS STS and bind the AWS trust relationship to the correct project/ref claims. For Jenkins, prefer the runner's AWS instance/task role or a supported federated identity flow over stored long-lived AWS keys.

## AWS Secrets Manager versus Vault

- Use **AWS Secrets Manager** first when the application and secret lifecycle are AWS-centric. The running app should retrieve its own runtime secret through a workload identity (for EKS, configure the cluster's supported workload identity mechanism and IAM policy).
- Add **Vault** when centralized policies, dynamic short-lived credentials, or a hybrid/multi-cloud estate justify operating it. Use OIDC/JWT or workload authentication; do not copy a permanent Vault token into every CI platform.
- Avoid storing the same database password in GitHub, Jenkins, GitLab, AWS Secrets Manager, and Vault. Pick an owner of each secret and let each workload authenticate to that owner.

