do $migration$
declare
  v_definition text;
  v_old text:= $old$  v_hourly_deleted:=0;$old$;
  v_new text:= $new$  -- Keep hourly analytics only for the four-day dashboard window.
  -- Monthly quota totals are stored independently in monthly counters.
  delete from private.api_usage_hourly
  where bucket_hour < now()-interval '4 days';
  get diagnostics v_hourly_deleted=row_count;$new$;
begin
  v_definition:=pg_get_functiondef('private.bmg_cleanup_expired_platform_data()'::regprocedure);

  -- The production function may already contain the new block after a direct hotfix.
  if position(v_new in v_definition)>0 then
    return;
  end if;

  if position(v_old in v_definition)=0 then
    raise exception 'Could not locate the hourly analytics cleanup assignment';
  end if;

  v_definition:=replace(v_definition,v_old,v_new);
  execute v_definition;
end;
$migration$;
