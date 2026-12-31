export interface Engagement {
  client: string;
  role: string;
  start: string;
  end: string;
  result: string;
  bullets: string[];
  stack: string[];
  open?: boolean;
}

export interface Job {
  employer: string;
  title: string;
  start: string;
  end: string;
  place: string;
  engagements: Engagement[];
}

export const jobs: Job[] = [
  {
    employer: "Equal Experts",
    title: "DevOps Engineer",
    start: "May 2025",
    end: "Present",
    place: "Remote",
    engagements: [
      {
        client: "John Lewis",
        role: "DevOps Engineer",
        start: "May 2025",
        end: "Present",
        result: "Deploys went from weeks to 3–5 minutes per environment",
        bullets: [
          "Cut deployments from weeks of manual work on on-premises infrastructure to 3–5 minutes per environment.",
          "Migrated an on-premises legacy service to Kubernetes (GKE) on GCP, replacing manual deployments with GitLab CI pipelines and Terraform-managed infrastructure.",
          "Made the service production-ready for support teams, with SLO-based alerting, Grafana dashboards, and runbooks.",
          "Added image and dependency scanning and CVE remediation to the pipelines, along with secrets management and least-privilege IAM.",
          "Ran knowledge-sharing sessions to prepare support teams to take over day-to-day operation of the service.",
        ],
        stack: [
          "GCP",
          "GKE",
          "Kubernetes",
          "Docker",
          "Terraform",
          "GitLab CI",
          "Prometheus",
          "Grafana",
          "Cloud Logging",
          "GCP Secret Manager",
          "Bash",
        ],
        open: true,
      },
    ],
  },
  {
    employer: "Thoughtworks",
    title: "Senior Consultant",
    start: "Oct 2021",
    end: "Apr 2025",
    place: "Bangalore",
    engagements: [
      {
        client: "SportRadar",
        role: "DevOps Engineer",
        start: "Mar 2024",
        end: "Apr 2025",
        result: "API response times cut by 80–85%",
        bullets: [
          "Ran high-traffic betting services on Kubernetes, improving stability with rate limiting, stronger performance testing pipelines, and metrics for monitoring and bottleneck detection.",
          "Served on the regular on-call rotation and led incident response for production issues.",
          "Adopted the org-wide Auto Pipeline Generator and shared Helm chart, ending custom pipeline upkeep and picking up platform fixes automatically.",
          "Helped the team roll out shadow and canary deployments for safer releases, and cut API response times by 80–85% through code optimizations.",
        ],
        stack: [
          "AWS",
          "EKS",
          "Kubernetes",
          "Docker",
          "Terraform",
          "GitLab CI",
          "Prometheus",
          "Grafana",
          "Loki",
          "K6",
          "AWS Secrets Manager",
          "Spring Boot",
          "RabbitMQ",
          "MySQL",
          "Redis",
          "Maven",
          "Gradle",
        ],
      },
      {
        client: "Credem Bank",
        role: "Client Enablement",
        start: "Oct 2023",
        end: "Feb 2024",
        result: "Validation time cut by 70%, with 99% data accuracy",
        bullets: [
          "Replaced manual ETL data validation with an automated test suite, cutting validation time by 70% and reaching 99% data accuracy.",
        ],
        stack: ["Python", "PyTest", "Teradata", "Azure DevOps"],
      },
      {
        client: "John Deere",
        role: "Backend Engineer",
        start: "Oct 2021",
        end: "Sep 2023",
        result: "Owned all DevOps for a 14-person team",
        bullets: [
          "Moved from development to owning all DevOps for a 14-person agile team.",
          "Optimized CI/CD workflows, automated repetitive tasks, and ran performance testing and tuning.",
          "Built RESTful domain APIs and led the data pipeline setup, with event-based sync from multiple sources into a single source of truth.",
          "Owned code quality and clean-code practices, drove estimation, and helped analyze architectural decisions.",
        ],
        stack: [
          "Java 17",
          "Spring Boot",
          "Scala",
          "Kafka",
          "AWS",
          "EKS",
          "MSK",
          "AWS Secrets Manager",
          "Terraform",
          "Docker",
          "Kubernetes",
          "Jenkins",
          "GitHub Actions",
          "Gradle",
        ],
      },
    ],
  },
  {
    employer: "Infosys",
    title: "Senior Systems Engineer",
    start: "Dec 2018",
    end: "Oct 2021",
    place: "Pune",
    engagements: [
      {
        client: "AT&T",
        role: "Workflow Developer",
        start: "Jan 2021",
        end: "Oct 2021",
        result: "Redesigned support workflows to resolve incidents faster",
        bullets: [
          "Redesigned support workflows for a major telecom provider using Nokia Motive SMP, reducing incident resolution times.",
          "Analyzed as-is service operations and designed to-be processes to improve operational efficiency.",
          "Coordinated deployments with cross-functional teams in an Agile setup, ensuring consistent, on-time releases.",
        ],
        stack: ["Nokia Motive SMP", "Java", "JavaScript", "XML", "HTML"],
      },
      {
        client: "British Telecom",
        role: "Systems Engineer",
        start: "Dec 2018",
        end: "Dec 2020",
        result: "Ran and supported a network monitoring platform",
        bullets: [
          "Operated and supported SMARTS, a network monitoring platform for a UK telecom provider, including incident resolution and post-release support.",
          "Triaged network alarms and automated repetitive operational tasks to improve platform reliability.",
        ],
        stack: ["SMARTS", "ASL", "Bash", "Perl", "WebLogic"],
      },
    ],
  },
];
