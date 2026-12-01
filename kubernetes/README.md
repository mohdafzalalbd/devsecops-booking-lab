# Optional Kubernetes deployment

This directory contains a restricted Deployment and an internal-only ClusterIP Service. It assumes you already have a Kubernetes cluster and a published image. The jump-server repository installs `kubectl`/`eksctl` but does not create an EKS cluster.

## Deploy from the jump server

1. Connect to the jump server using SSM and confirm `kubectl` points to the intended learning cluster.
2. Edit `deployment.yaml` and replace `ghcr.io/OWNER/REPOSITORY:COMMIT_SHA` with the image reference created by CI.
3. Apply the manifests and check rollout:

```sh
kubectl apply -f kubernetes/deployment.yaml -f kubernetes/service.yaml
kubectl rollout status deployment/mock-interview-booking
kubectl get pods,svc -l app.kubernetes.io/name=mock-interview-booking
```

If the GitHub Container Registry package is private, configure a Kubernetes image pull secret for the namespace. Never put a registry token in these YAML files.

## Access it privately

On the jump server, start a port forward and leave it running:

```sh
kubectl port-forward --address 127.0.0.1 service/mock-interview-booking 8080:80
```

From your workstation, start an SSM port-forward session to the jump server's port 8080 using the command in `docs/private-aws-lab.md`, then open <http://localhost:8080>.

The Service is not exposed publicly. The pod uses a non-root UID, a read-only root filesystem, no service-account token, dropped Linux capabilities, resource limits, and health probes.

