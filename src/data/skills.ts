export interface SkillGroup {
  group: string;
  items: string[];
}

export const skills: SkillGroup[] = [
  { group: "Cloud", items: ["GCP", "AWS"] },
  { group: "Containers", items: ["Docker", "Kubernetes", "Helm"] },
  { group: "Infrastructure as code", items: ["Terraform", "Ansible"] },
  { group: "CI/CD", items: ["GitLab CI", "GitHub Actions", "Jenkins"] },
  { group: "Observability", items: ["Prometheus", "Grafana", "AppDynamics", "SLOs/SLIs"] },
  { group: "Security", items: ["Image Scanning", "CVE Remediation", "Secrets Management", "IAM"] },
  {
    group: "Backend and data",
    items: ["Java", "Spring Boot", "Kafka", "RabbitMQ", "MySQL", "Redis"],
  },
  { group: "Languages and systems", items: ["Python", "Bash", "SQL", "Linux"] },
];
