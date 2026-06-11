/* API → Component format transformers */

const TYPE_MAP = {
  full:     "To'liq stavka",
  part:     "Yarim stavka",
  remote:   "Masofaviy",
  freelance:"Freelance",
  shift:    "Smenali ish",
};

const TYPE_REVERSE = Object.fromEntries(
  Object.entries(TYPE_MAP).map(([k, v]) => [v, k])
);

function fmt(num) {
  if (!num) return '0';
  return String(num).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function transformJob(j) {
  return {
    id:          j.id,
    title:       j.title,
    company:     j.company_detail?.name  ?? '',
    companyId:   j.company_detail?.id    ?? j.company,
    logo:        j.company_detail?.logo_text  ?? '',
    logoImage:   j.company_detail?.logo_image_url || null,
    color:       j.company_detail?.logo_color ?? '#e91e8c',
    logoText:    j.company_detail?.text_color ?? '#fff',
    type:        j.type_display ?? TYPE_MAP[j.job_type] ?? j.job_type,
    location:    j.location,
    salary:      fmt(j.salary_min),
    salaryMax:   fmt(j.salary_max),
    isNew:       j.is_featured,
    isActive:    j.is_active,
    tags:        j.tags_detail?.map(t => t.name) ?? [],
    desc:        j.description ?? '',
    requirements:j.requirements ?? [],
    benefits:    j.benefits ?? [],
    views:       j.views_count ?? 0,
    createdAt:   j.created_at,
  };
}

export function transformCompany(c) {
  return {
    id:         c.id,
    name:       c.name,
    logo:       c.logo_text,
    logoImage:  c.logo_image_url || null,
    color:      c.logo_color,
    textColor:  c.text_color,
    industry:   c.industry,
    size:       c.size,
    location:   c.location,
    desc:       c.description,
    rating:     parseFloat(c.rating),
    verified:   c.is_verified,
    jobs:       c.jobs_count ?? 0,
    website:    c.website ?? '',
  };
}

export function transformArticle(a) {
  return {
    id:        a.id,
    title:     a.title,
    category:  a.category,
    readTime:  a.read_time,
    date:      a.created_at ? new Date(a.created_at).toLocaleDateString('uz-UZ') : '',
    featured:  a.is_featured,
    color:     a.color,
    icon:      a.icon,
    desc:      a.description,
    content:   a.content ?? '',
    views:     a.views_count ?? 0,
  };
}

export function jobTypeKey(displayValue) {
  return TYPE_REVERSE[displayValue] ?? 'full';
}
