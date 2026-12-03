begin;

with updated as (
  update public.api_services
  set
    description = 'أداة تحليل الصور من مزود Star X عبر Lens appbackend غير الرسمي. تتطلب LENS_SECRET خادميًا، وتقبل صور JPEG وPNG وWebP بصيغة Base64 حتى 10 MB.',
    docs_markdown = E'# Image analysis tool — Star X\n\nPOST /api/v1/ai/image-analysis-tool\n\nProvider: Star X\n\nRequired JSON field: `image` (Base64 image data or data URI; JPEG, PNG, WebP; decoded size up to 10 MB). Maximum JSON request body: 15 MB. No custom prompt or instruction field is supported. Success returns JSON with `success`, `reply`, `provider`, `service`, and `access`.\n\nThe upstream is the unofficial Lens appbackend endpoint, not a documented public Lens API. It may change or stop without notice. Configure the server-only `LENS_SECRET` environment variable before enabling requests. No secret is stored in this database record.',
    current_version = current_version + 1,
    updated_at = now()
  where slug = 'image-analysis-tool'
    and docs_markdown ilike '%prompt%'
  returning *
)
insert into public.api_service_versions (service_id, version, snapshot, change_note)
select
  id,
  current_version,
  jsonb_build_object(
    'slug', slug,
    'name', name,
    'description', description,
    'category', category,
    'endpoint_path', endpoint_path,
    'http_method', http_method,
    'docs_markdown', docs_markdown,
    'status', status,
    'source_type', source_type,
    'weight', weight,
    'healthcheck_config', healthcheck_config
  ),
  'إزالة حقل prompt من توثيق Image analysis tool لمطابقة واجهة الخدمة الفعلية'
from updated;

commit;
