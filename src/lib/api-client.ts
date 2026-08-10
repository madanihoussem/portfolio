const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export const apiClient = {
  async getExperiences() {
    const res = await fetch(`${API_BASE}/api/v1/experiences`, {
      cache: 'no-store',
    });
    if (!res.ok) throw new Error('Failed to fetch experiences');
    return res.json();
  },

  async getFormations() {
    const res = await fetch(`${API_BASE}/api/v1/formations`, {
      cache: 'no-store',
    });
    if (!res.ok) throw new Error('Failed to fetch formations');
    return res.json();
  },

  async getCompetences() {
    const res = await fetch(`${API_BASE}/api/v1/competences`, {
      cache: 'no-store',
    });
    if (!res.ok) throw new Error('Failed to fetch competences');
    return res.json();
  },

  async getLangues() {
    const res = await fetch(`${API_BASE}/api/v1/langues`, {
      cache: 'no-store',
    });
    if (!res.ok) throw new Error('Failed to fetch langues');
    return res.json();
  },

  async getProjets() {
    const res = await fetch(`${API_BASE}/api/v1/projets`, {
      cache: 'no-store',
    });
    if (!res.ok) throw new Error('Failed to fetch projets');
    return res.json();
  },

  async getCentresInteret() {
    const res = await fetch(`${API_BASE}/api/v1/centres-interet`, {
      cache: 'no-store',
    });
    if (!res.ok) throw new Error('Failed to fetch centres interet');
    return res.json();
  },
};