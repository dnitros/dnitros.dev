export interface Project {
  name: string;
  text: string;
  tags: string[];
  url?: string;
}

export const projects: Project[] = [
  {
    name: "homelab",
    text: "Self-hosted services on a Raspberry Pi, managed as code with Docker Compose. A script sets up a fresh Pi. Traefik handles routing and TLS certificates, Cloudflare Tunnel exposes public services, and Tailscale gives private access.",
    tags: ["Docker Compose", "Traefik", "Cloudflare Tunnel", "Tailscale"],
  },
  {
    name: "pironman",
    text: "A command-line tool and daemon, written in Go, that controls the lights, display and fan of a Raspberry Pi 5 case.",
    tags: ["Go", "systemd", "GitHub Actions"],
    url: "https://github.com/dnitros/pironman",
  },
  {
    name: "dotfiles",
    text: "My machine setup, managed with GNU Stow.",
    tags: ["Shell", "GNU Stow", "Homebrew"],
    url: "https://github.com/dnitros/dotfiles",
  },
];
