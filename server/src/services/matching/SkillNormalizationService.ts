export class SkillNormalizationService {
  private static ALIAS_MAP: Record<string, string> = {
    'react.js': 'React',
    reactjs: 'React',
    react: 'React',
    'node.js': 'Node.js',
    nodejs: 'Node.js',
    node: 'Node.js',
    'express.js': 'Express.js',
    expressjs: 'Express.js',
    express: 'Express.js',
    'vue.js': 'Vue.js',
    vuejs: 'Vue.js',
    vue: 'Vue.js',
    'next.js': 'Next.js',
    nextjs: 'Next.js',
    'nest.js': 'NestJS',
    nestjs: 'NestJS',
    postgresql: 'PostgreSQL',
    postgres: 'PostgreSQL',
    mongodb: 'MongoDB',
    mongo: 'MongoDB',
    typescript: 'TypeScript',
    ts: 'TypeScript',
    javascript: 'JavaScript',
    js: 'JavaScript',
    python: 'Python',
    py: 'Python',
    golang: 'Go',
    docker: 'Docker',
    kubernetes: 'Kubernetes',
    k8s: 'Kubernetes',
    aws: 'AWS',
    'amazon web services': 'AWS',
    gcp: 'Google Cloud',
    'google cloud platform': 'Google Cloud',
    azure: 'Azure',
    'microsoft azure': 'Azure',
    tailwind: 'Tailwind CSS',
    tailwindcss: 'Tailwind CSS',
    css3: 'CSS',
    html5: 'HTML',
  };

  /**
   * Normalizes a raw skill string into a canonical skill representation.
   */
  static normalize(skill: string): string {
    if (!skill || typeof skill !== 'string') return '';

    const cleaned = skill
      .trim()
      .toLowerCase()
      .replace(/[^\w\s.#+-]/g, '');

    if (this.ALIAS_MAP[cleaned]) {
      return this.ALIAS_MAP[cleaned];
    }

    // Capitalize first letter of each word if not in alias map
    return skill
      .trim()
      .split(/\s+/)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }

  /**
   * Normalizes an array of skill strings and removes duplicates.
   */
  static normalizeArray(skills: string[]): string[] {
    if (!Array.isArray(skills)) return [];

    const set = new Set<string>();
    for (const raw of skills) {
      const norm = this.normalize(raw);
      if (norm) {
        set.add(norm);
      }
    }
    return Array.from(set);
  }

  /**
   * Checks if candidate skill matches job requirement skill with evidence trace.
   */
  static isMatch(jobSkill: string, candidateSkills: string[]): { matched: boolean; normalizedJobSkill: string; matchedCandidateSkill?: string } {
    const normJob = this.normalize(jobSkill);
    const normCandList = this.normalizeArray(candidateSkills);

    const found = normCandList.find((c) => c.toLowerCase() === normJob.toLowerCase());
    return {
      matched: !!found,
      normalizedJobSkill: normJob,
      matchedCandidateSkill: found,
    };
  }
}
