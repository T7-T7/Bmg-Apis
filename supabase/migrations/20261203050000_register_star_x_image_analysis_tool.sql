begin;

with inserted as (
  insert into public.api_services (
    slug, name, description, category, endpoint_path, http_method,
    docs_markdown, status, source_type, weight, current_version, updated_at
  )
  values (
    'image-analysis-tool',
    'Image analysis tool',
    'أداة تحليل الصور من مزود Star X عبر Lens appbackend غير الرسمي. تتطلب LENS_SECRET خادميًا، وتقبل صور JPEG وPNG وWebP بصيغة Base64 حتى 10 MB.',
    'ai',
    '/api/v1/ai/image-analysis-tool',
    'POST',
    E'# Image analysis tool — Star X\n\nPOST /api/v1/ai/image-analysis-tool\n\nProvider: Star X\n\nRequired JSON field: `image` (Base64 image data or data URI; JPEG, PNG, WebP; decoded size up to 10 MB). Optional: `prompt` (up to 4000 characters; defaults to an Arabic detailed image-analysis instruction). Maximum JSON request body: 15 MB. Success returns JSON with `success`, `reply`, `prompt`, `provider`, `service`, and `access`.\n\nThe upstream is the unofficial Lens appbackend endpoint, not a documented public Lens API. It may change or stop without notice. Configure the server-only `LENS_SECRET` environment variable before enabling requests. No secret is stored in this database record.',
    'active',
    'community',
    1,
    1,
    now()
  )
  on conflict (slug) do nothing
  returning *
)
insert into public.api_service_versions (service_id, version, snapshot, change_note)
select
  id,
  1,
  jsonb_build_object(
    'slug', slug, 'name', name, 'description', description, 'category', category,
    'endpoint_path', endpoint_path, 'http_method', http_method, 'docs_markdown', docs_markdown,
    'status', status, 'source_type', source_type, 'weight', weight,
    'healthcheck_config', healthcheck_config
  ),
  'إضافة Image analysis tool من مزود Star X'
from inserted;

commit;
