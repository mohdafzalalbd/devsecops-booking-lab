# Same CI/CD learning stages in three tools

The three pipeline files implement the same first delivery slice with each platform's native syntax:

| Concept | GitHub Actions | Jenkins | GitLab CI |
| --- | --- | --- | --- |
| Pipeline definition | `.github/workflows/` | `Jenkinsfile` | `.gitlab-ci.yml` |
| Pull request / merge request checks | `pull_request` trigger | Multibranch Pipeline / branch source | Merge request pipeline |
| Test and dependency audit | `validate.yml` | `Jenkinsfile` | `unit_tests`, `dependency_advisories` |
| SAST | CodeQL workflow | SonarQube scanner | GitLab SAST template |
| Secret detection | Gitleaks action | Gitleaks CLI | GitLab Secret Detection template |
| Dependency scanning | `npm audit` + Trivy filesystem | `npm audit` + Trivy filesystem | Dependency Scanning template + `npm audit` |
| Container build and scan | Docker + Trivy | Docker + Trivy | Docker-in-Docker + Container Scanning template |
| Immutable image publication | GHCR with `GITHUB_TOKEN` | GHCR credentials scoped in Jenkins | GitLab Container Registry with job token |
| DAST | Disposable container + ZAP baseline | Disposable container + ZAP baseline | Disposable container + ZAP baseline |
| Native credential storage | Repository/environment secrets | Jenkins Credentials, ideally folder scoped | Masked/protected CI/CD variables or file variables |

## What you must configure when you set up each platform

- **GitHub:** Enable Actions and code scanning for the public repository. The workflow intentionally has no AWS credentials. It publishes a commit-tagged image to GHCR only after checks pass on `main`; AWS OIDC and deployment permissions are a later exercise.
- **Jenkins:** Use a Linux agent labeled `devsecops-linux` with Node.js 24, Docker, `npm`, `gitleaks`, `trivy`, `sonar-scanner`, `curl`, and `seq`. Configure the SonarQube server in Jenkins as `sonarqube`; create a `container-registry` credential and replace the GHCR image placeholder. Do not run untrusted pull request jobs on an agent that has deployment credentials.
- **GitLab:** The included security templates add GitLab SAST, Dependency Scanning, Secret Detection, and Container Scanning. Docker image build/DAST jobs require a runner configured for Docker-in-Docker with the required privilege. Template availability and security feature access can depend on the GitLab instance/version/tier.
- **Kubernetes:** The manifests assume an existing cluster and a published image. Replace `OWNER/REPOSITORY:COMMIT_SHA`, authenticate image pulls if the package is private, then apply the manifests. The service is `ClusterIP`; use `kubectl port-forward` plus the SSM tunnel for private access.
- **GHCR:** Packages are private by default. Choose visibility deliberately or configure a pull secret for the jump server/cluster; never put registry credentials in Git.

## Promotion and environments

For the first lab, deploy the same immutable image digest to dev, staging, and production. Use a separate protected environment/credential scope for each target and require approval before staging and production. Avoid rebuilding the image for each environment. The starter does not create AWS infrastructure, a public ingress, or production cloud credentials.

