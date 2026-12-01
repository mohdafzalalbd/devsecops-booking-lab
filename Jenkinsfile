pipeline {
  agent { label 'devsecops-linux' }

  options {
    timestamps()
    timeout(time: 45, unit: 'MINUTES')
    disableConcurrentBuilds()
  }

  environment {
    IMAGE_NAME = 'booking-lab'
    IMAGE_TAG = "${BUILD_NUMBER}"
    IMAGE_REPOSITORY = 'ghcr.io/OWNER/REPOSITORY'
  }

  stages {
    stage('Checkout') {
      steps { checkout scm }
    }

    stage('Test and dependency check') {
      steps {
        sh 'npm ci'
        sh 'npm test'
        sh 'npm run check'
        sh 'npm audit --audit-level=high'
      }
    }

    stage('SAST - SonarQube') {
      steps {
        withSonarQubeEnv('sonarqube') {
          sh 'sonar-scanner'
        }
      }
    }

    stage('Secret and filesystem scans') {
      parallel {
        stage('Gitleaks') {
          steps { sh 'gitleaks detect --source . --no-git --exit-code 1' }
        }
        stage('Trivy filesystem') {
          steps { sh 'trivy fs --scanners vuln,misconfig,secret --ignore-unfixed --severity HIGH,CRITICAL --exit-code 1 .' }
        }
      }
    }

    stage('Build and scan image') {
      steps {
        sh 'docker build --tag "$IMAGE_NAME:$IMAGE_TAG" .'
        sh 'trivy image --ignore-unfixed --severity HIGH,CRITICAL --exit-code 1 "$IMAGE_NAME:$IMAGE_TAG"'
      }
    }

    stage('DAST - ZAP baseline') {
      steps {
        sh '''
          set -eu
          docker rm --force booking-lab-dast >/dev/null 2>&1 || true
          docker run --detach --name booking-lab-dast --network host "$IMAGE_NAME:$IMAGE_TAG"
          trap 'docker rm --force booking-lab-dast >/dev/null 2>&1 || true' EXIT
          for attempt in $(seq 1 20); do
            if curl --fail --silent http://127.0.0.1:8080/healthz; then break; fi
            sleep 2
          done
          docker run --rm --network host ghcr.io/zaproxy/zaproxy:stable zap-baseline.py -t http://127.0.0.1:8080 -I
        '''
      }
    }

    stage('Publish immutable image') {
      when { branch 'main' }
      steps {
        withCredentials([usernamePassword(credentialsId: 'container-registry', usernameVariable: 'REGISTRY_USER', passwordVariable: 'REGISTRY_TOKEN')]) {
          sh '''
            set +x
            printf '%s' "$REGISTRY_TOKEN" | docker login ghcr.io --username "$REGISTRY_USER" --password-stdin
            docker tag "$IMAGE_NAME:$IMAGE_TAG" "$IMAGE_REPOSITORY:$GIT_COMMIT"
            docker push "$IMAGE_REPOSITORY:$GIT_COMMIT"
            docker logout ghcr.io
          '''
        }
      }
    }
  }

  post {
    always {
      sh 'docker rm --force booking-lab-dast >/dev/null 2>&1 || true'
    }
  }
}

