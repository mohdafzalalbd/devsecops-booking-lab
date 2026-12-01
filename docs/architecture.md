# Architecture — first milestone

## Local app flow

```text
Browser
  ├── GET /                 → serves the booking page
  ├── GET /api/slots         → returns demo slot availability
  └── POST /api/bookings     → validates and reserves one slot in memory
                                  └── restart clears demo bookings
```

This first slice deliberately has no login, persistent database, cloud access, or personal-data requirement. Those are separate learning topics; adding them later lets us discuss authentication, authorization, data protection, backups, and runtime secret access at the right pipeline stages.

## Target delivery flow

```text
GitHub repository
   → PR validation: tests + SAST + SCA + secret scan
   → build one container image + image vulnerability scan
   → publish immutable image to a registry
   → deploy image to dev
   → smoke test + DAST
   → approval and promote the same image to staging
   → production approval and deploy
   → health check; rollback to prior image if needed
```

GitHub Actions is the first CI implementation. Jenkins and GitLab CI will later implement the same stages so their credential models and runner behavior can be compared. AWS access will use OIDC short-lived role credentials. The application will retrieve runtime secrets using its workload identity; CI should not bake secret values into the image.

