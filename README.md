# Mock Interview Booking — DevSecOps Learning Lab

A small booking app used to learn a production-inspired CI/CD pipeline one stage at a time. This is a learning project, not a production service. Use fictional student data only.

## Current milestone

The starter app runs locally with Node.js and uses in-memory data. It lists demo interview slots and accepts a booking. Bookings disappear when the process restarts. A hardened container and private SSM deployment guide are included; a database, authentication, and CI-based AWS deployment are later milestones.

## Run locally

From this directory:

```sh
npm start
```

Open <http://localhost:8080>. No external services or cloud resources are needed for this milestone.

## Learning path

1. Understand the app and its HTTP/API flow.
2. Run the automated API tests locally and inspect the pull-request workflow in `.github/workflows/validate.yml`.
3. Review CodeQL SAST, `npm audit` SCA, Trivy filesystem/image scans, Gitleaks secret scanning, and OWASP ZAP baseline DAST in the GitHub workflows.
4. Build the container and deploy privately using [the SSM lab guide](docs/private-aws-lab.md).
5. Compare the parallel pipeline definitions in GitHub Actions, [Jenkins](Jenkinsfile), and [GitLab CI](.gitlab-ci.yml).
6. Deploy the same image to dev, run smoke checks and DAST, then promote it through staging and production approvals.
7. Use GitHub Actions with AWS OIDC and environment protections; keep app runtime secrets in AWS Secrets Manager.
8. Do a focused HashiCorp Vault comparison.

## Repository layout

```text
app/       Minimal web app and API
docs/      Architecture and stage-by-stage learning notes
kubernetes/ Restricted Deployment and ClusterIP Service manifests
Jenkinsfile Jenkins implementation of the validation/security pipeline
.gitlab-ci.yml GitLab implementation plus native security templates
```

## Safety notes

- Do not enter real student data or real credentials.
- Do not commit `.env`, cloud credentials, Terraform state, or secret values.
- The demo API is intentionally unauthenticated and stores data only in memory. It must not be exposed to the public internet.
- The jump-server project is a separate AWS administration lab. CI jobs will initially use hosted runners; the jump server is not the CI runner.

## License and security

This learning material is released under the [MIT License](LICENSE). Read [SECURITY.md](SECURITY.md) and the [security model](docs/security-model.md) before connecting it to an AWS account. It is not a production booking service.

For the three CI platforms, see [docs/ci-platforms.md](docs/ci-platforms.md). For credential boundaries and OIDC, see [docs/secrets-and-credentials.md](docs/secrets-and-credentials.md). Optional Kubernetes deployment steps are in [kubernetes/README.md](kubernetes/README.md).

