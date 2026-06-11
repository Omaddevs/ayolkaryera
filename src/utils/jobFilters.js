import { jobTypeKey } from './transform';

const ORDER_MAP = {
  new: '-created_at',
  'salary-hi': '-salary_min',
  'salary-lo': 'salary_min',
};

export function buildJobsQuery({
  query = '',
  filterType = [],
  filterLoc = [],
  filterSalary = null,
  filterCompany = null,
  sort = 'new',
} = {}) {
  const params = new URLSearchParams();
  params.set('page_size', '500');
  params.set('ordering', ORDER_MAP[sort] || '-created_at');
  params.set('is_active', 'true');

  if (query.trim()) params.set('search', query.trim());
  if (filterCompany) params.set('company', String(filterCompany));
  if (filterSalary?.min != null) params.set('salary_min', String(filterSalary.min));
  if (filterSalary?.max != null && filterSalary.max !== Infinity) {
    params.set('salary_max', String(filterSalary.max));
  }

  filterType.forEach(t => params.append('job_type', jobTypeKey(t)));
  filterLoc.forEach(l => params.append('location', l));

  return `/api/jobs/?${params.toString()}`;
}

export function parseJobsSearchParams(params) {
  return {
    query: params.get('search') || params.get('q') || '',
    filterType: params.getAll('type').length
      ? params.getAll('type')
      : (params.get('type') ? [params.get('type')] : []),
    filterLoc: params.getAll('location'),
    filterCompany: params.get('company') ? Number(params.get('company')) : null,
    jobId: params.get('job'),
  };
}
