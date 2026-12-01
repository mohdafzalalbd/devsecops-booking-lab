# Private AWS lab deployment through the jump server

This is a private learning deployment, not a public production service. The jump-server repository creates one EC2 host with no inbound security-group rules and uses SSM for administration. Keep the application bound to the host loopback address and reach it through an SSM port-forwarding session.

## 1. Build and run on the jump server

After the learning repository is available from GitHub, connect to the jump server using the existing SSM workflow, clone the app repository, and run from its root:

```sh
docker build -t booking-lab:dev .
docker run -d \
  --name booking-lab \
  --restart unless-stopped \
  -p 127.0.0.1:8080:8080 \
  --read-only \
  --tmpfs /tmp:rw,noexec,nosuid,size=16m \
  --cap-drop=ALL \
  --security-opt=no-new-privileges \
  --pids-limit=100 \
  --memory=128m \
  --cpus=0.5 \
  booking-lab:dev
```

The loopback-only port mapping is deliberate: it does not open an inbound port on the EC2 security group. The container runs as the unprivileged `node` user, has a read-only root filesystem, and receives CPU/memory limits.

## 2. Open a private tunnel from your workstation

Using your existing AWS profile and the jump-server instance ID, start Session Manager port forwarding:

```sh
aws ssm start-session \
  --target YOUR_JUMP_SERVER_INSTANCE_ID \
  --document-name AWS-StartPortForwardingSession \
  --parameters '{"portNumber":["8080"],"localPortNumber":["8080"]}' \
  --region YOUR_AWS_REGION
```

Keep that session open, then browse to <http://localhost:8080>. The app page and `/healthz` are reachable through the tunnel only while the session is active.

## 3. Verify and stop the demo

On the jump server:

```sh
docker ps --filter name=booking-lab
docker inspect --format '{{.State.Health.Status}}' booking-lab
docker logs booking-lab
docker rm --force booking-lab
```

The booking store is in-memory and clears on restart. Use fictional details only. Do not expose this demo to the internet or use it for real student bookings; authentication, a persistent database, data-retention rules, and operational monitoring are still future work.

