-- Karvisto temel şema: firma, üyelik, şube, hammadde, reçete.
-- Kurallar:
--  * Her satır bir firmaya aittir; kullanıcı yalnız üyesi olduğu firmanın satırlarını görür (RLS).
--  * Para kuruş (bigint) olarak tutulur. Fiyat, hammaddenin birimi (kg/lt/adet) başınadır.
--  * Bileşen ile reçete/hammadde aynı firmada olmak zorundadır (bileşik yabancı anahtar).

create schema if not exists ozel;
revoke all on schema ozel from public;
grant usage on schema ozel to authenticated;

-- ---------------------------------------------------------------------------
-- Tablolar
-- ---------------------------------------------------------------------------

create table public.firma (
  id uuid primary key default gen_random_uuid(),
  ad text not null check (char_length(btrim(ad)) between 1 and 120),
  -- 0,55 = 100 TL'lik satışta en çok 55 TL maliyet
  hedef_oran numeric(4, 3) not null default 0.55 check (hedef_oran > 0 and hedef_oran < 1),
  -- önerilen fiyatın yuvarlanacağı adım, kuruş (100 = 1 TL)
  fiyat_adimi integer not null default 1000 check (fiyat_adimi in (100, 500, 1000)),
  -- örnek verilerle açılmış deneme firması
  ornek boolean not null default false,
  olusturuldu timestamptz not null default now()
);

create table public.firma_uyesi (
  firma_id uuid not null references public.firma (id) on delete cascade,
  kullanici_id uuid not null references auth.users (id) on delete cascade,
  rol text not null default 'yonetici' check (rol in ('yonetici', 'uretim')),
  olusturuldu timestamptz not null default now(),
  primary key (firma_id, kullanici_id)
);
create index firma_uyesi_kullanici_idx on public.firma_uyesi (kullanici_id);

create table public.sube (
  id uuid primary key default gen_random_uuid(),
  firma_id uuid not null references public.firma (id) on delete cascade,
  ad text not null check (char_length(btrim(ad)) between 1 and 80),
  sira integer not null default 0,
  olusturuldu timestamptz not null default now()
);
create unique index sube_firma_ad_idx on public.sube (firma_id, lower(ad));

create table public.hammadde (
  id uuid primary key default gen_random_uuid(),
  firma_id uuid not null references public.firma (id) on delete cascade,
  ad text not null check (char_length(btrim(ad)) between 1 and 120),
  birim text not null check (birim in ('kg', 'lt', 'adet')),
  fiyat bigint check (fiyat > 0),
  onceki_fiyat bigint check (onceki_fiyat > 0),
  fiyat_tarihi date,
  olusturuldu timestamptz not null default now(),
  unique (id, firma_id)
);
create unique index hammadde_firma_ad_idx on public.hammadde (firma_id, lower(ad));

create table public.hammadde_fiyat (
  id bigint generated always as identity primary key,
  hammadde_id uuid not null,
  firma_id uuid not null references public.firma (id) on delete cascade,
  fiyat bigint not null check (fiyat > 0),
  gecerli date not null default current_date,
  olusturuldu timestamptz not null default now(),
  foreign key (hammadde_id, firma_id) references public.hammadde (id, firma_id) on delete cascade
);
create index hammadde_fiyat_hammadde_idx on public.hammadde_fiyat (hammadde_id, olusturuldu desc);
create index hammadde_fiyat_firma_idx on public.hammadde_fiyat (firma_id);

create table public.recete (
  id uuid primary key default gen_random_uuid(),
  firma_id uuid not null references public.firma (id) on delete cascade,
  ad text not null check (char_length(btrim(ad)) between 1 and 120),
  kategori text not null default 'Diğer' check (char_length(btrim(kategori)) between 1 and 60),
  -- bir partinin adı: tepsi, parti, kazan...
  parti_adi text not null default 'parti' check (char_length(btrim(parti_adi)) between 1 and 30),
  -- bir partiden çıkan miktar, satış birimi cinsinden
  verim numeric(12, 3) not null check (verim > 0),
  birim text not null check (birim in ('kg', 'lt', 'adet')),
  dilim integer check (dilim > 0),
  -- satış birimi başına fiyat, kuruş; ara üründe boş
  satis_fiyati bigint check (satis_fiyati > 0),
  alerjenler text[] not null default '{}',
  -- ara ürün: satılmaz, başka reçetelerin içine girer (hamur, şerbet...)
  ara boolean not null default false,
  olusturuldu timestamptz not null default now(),
  unique (id, firma_id)
);
create unique index recete_firma_ad_idx on public.recete (firma_id, lower(ad));

create table public.recete_bilesen (
  id uuid primary key default gen_random_uuid(),
  firma_id uuid not null references public.firma (id) on delete cascade,
  recete_id uuid not null,
  tur text not null check (tur in ('hammadde', 'ara', 'iscilik', 'gider')),
  hammadde_id uuid,
  ara_recete_id uuid,
  miktar numeric(12, 3),
  -- işçilik ve gider için parti başına tutar, kuruş
  tutar bigint,
  sira integer not null default 0,
  olusturuldu timestamptz not null default now(),
  foreign key (recete_id, firma_id) references public.recete (id, firma_id) on delete cascade,
  foreign key (hammadde_id, firma_id) references public.hammadde (id, firma_id) on delete restrict,
  foreign key (ara_recete_id, firma_id) references public.recete (id, firma_id) on delete restrict,
  constraint bilesen_tur_alanlari check (
    (tur = 'hammadde' and hammadde_id is not null and ara_recete_id is null and miktar > 0 and tutar is null)
    or (tur = 'ara' and ara_recete_id is not null and hammadde_id is null and miktar > 0 and tutar is null
        and ara_recete_id <> recete_id)
    or (tur in ('iscilik', 'gider') and hammadde_id is null and ara_recete_id is null
        and miktar is null and tutar >= 0)
  )
);
create index recete_bilesen_recete_idx on public.recete_bilesen (recete_id);
create index recete_bilesen_firma_idx on public.recete_bilesen (firma_id);
create index recete_bilesen_hammadde_idx on public.recete_bilesen (hammadde_id) where hammadde_id is not null;
create index recete_bilesen_ara_idx on public.recete_bilesen (ara_recete_id) where ara_recete_id is not null;
-- Bir reçetede işçilik ve gider satırı en çok birer tane olur
create unique index recete_bilesen_tek_iscilik_idx on public.recete_bilesen (recete_id, tur)
  where tur in ('iscilik', 'gider');

-- ---------------------------------------------------------------------------
-- Yardımcı fonksiyonlar (dışarıya açık olmayan şemada)
-- ---------------------------------------------------------------------------

-- Kullanıcının üyesi olduğu firmalar. Politikalar bunu kullanır; firma_uyesi üzerindeki
-- politikanın kendini çağırmasını önlemek için security definer.
create function ozel.uye_firmalari()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select firma_id from public.firma_uyesi where kullanici_id = (select auth.uid());
$$;

create function ozel.yonetici_firmalari()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select firma_id from public.firma_uyesi
  where kullanici_id = (select auth.uid()) and rol = 'yonetici';
$$;

create function ozel.firma_olustur(p_ad text, p_subeler text[], p_ornek boolean)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_kullanici uuid := (select auth.uid());
  v_firma uuid;
  v_sube text;
  v_sira integer := 0;
begin
  if v_kullanici is null then
    raise exception 'Giriş yapılmamış' using errcode = '28000';
  end if;
  if exists (select 1 from public.firma_uyesi where kullanici_id = v_kullanici) then
    raise exception 'Bu kullanıcının zaten bir firması var' using errcode = 'P0001';
  end if;

  insert into public.firma (ad, ornek) values (btrim(p_ad), coalesce(p_ornek, false))
  returning id into v_firma;
  insert into public.firma_uyesi (firma_id, kullanici_id, rol) values (v_firma, v_kullanici, 'yonetici');

  foreach v_sube in array coalesce(p_subeler, '{}') loop
    if btrim(v_sube) <> '' then
      insert into public.sube (firma_id, ad, sira) values (v_firma, btrim(v_sube), v_sira)
      on conflict do nothing;
      v_sira := v_sira + 1;
    end if;
  end loop;

  return v_firma;
end;
$$;

revoke all on function ozel.uye_firmalari() from public;
revoke all on function ozel.yonetici_firmalari() from public;
revoke all on function ozel.firma_olustur(text, text[], boolean) from public;
grant execute on function ozel.uye_firmalari() to authenticated;
grant execute on function ozel.yonetici_firmalari() to authenticated;
grant execute on function ozel.firma_olustur(text, text[], boolean) to authenticated;

-- Dışarıya açık sarmalayıcı: çağıranın yetkisiyle çalışır, asıl iş ozel şemasında.
create function public.firma_olustur(p_ad text, p_subeler text[] default '{}', p_ornek boolean default false)
returns uuid
language sql
security invoker
set search_path = ''
as $$
  select ozel.firma_olustur(p_ad, p_subeler, p_ornek);
$$;
revoke all on function public.firma_olustur(text, text[], boolean) from public, anon;
grant execute on function public.firma_olustur(text, text[], boolean) to authenticated;

-- Fiyat girişi: yeni fiyatı yazar, eskisini "önceki fiyat" yapar ve geçmişe ekler. Tek işlem.
create function public.fiyat_gir(p_hammadde uuid, p_fiyat bigint)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_firma uuid;
  v_eski bigint;
begin
  if p_fiyat is null or p_fiyat <= 0 then
    raise exception 'Fiyat sıfırdan büyük olmalı' using errcode = '22023';
  end if;

  select firma_id, fiyat into v_firma, v_eski
  from public.hammadde where id = p_hammadde for update;
  if v_firma is null then
    raise exception 'Hammadde bulunamadı' using errcode = 'P0002';
  end if;
  if v_eski is not distinct from p_fiyat then
    return;
  end if;

  update public.hammadde
  set fiyat = p_fiyat, onceki_fiyat = v_eski, fiyat_tarihi = current_date
  where id = p_hammadde;

  insert into public.hammadde_fiyat (hammadde_id, firma_id, fiyat) values (p_hammadde, v_firma, p_fiyat);
end;
$$;
revoke all on function public.fiyat_gir(uuid, bigint) from public, anon;
grant execute on function public.fiyat_gir(uuid, bigint) to authenticated;

-- Ara reçeteler birbirinin içine dönerek giremez (A içinde B, B içinde A).
create function ozel.bilesen_dongu_kontrol()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.tur = 'ara' then
    if exists (
      with recursive alt as (
        select b.ara_recete_id as id from public.recete_bilesen b
        where b.recete_id = new.ara_recete_id and b.tur = 'ara'
        union
        select b.ara_recete_id from public.recete_bilesen b
        join alt on b.recete_id = alt.id
        where b.tur = 'ara'
      )
      select 1 from alt where id = new.recete_id
    ) then
      raise exception 'Bu ara ürün, eklemeye çalıştığın reçeteyi zaten içeriyor' using errcode = 'P0001';
    end if;
  end if;
  return new;
end;
$$;

create trigger bilesen_dongu_kontrol
before insert or update on public.recete_bilesen
for each row execute function ozel.bilesen_dongu_kontrol();

-- ---------------------------------------------------------------------------
-- Yetkiler ve satır güvenliği
-- ---------------------------------------------------------------------------

alter table public.firma enable row level security;
alter table public.firma_uyesi enable row level security;
alter table public.sube enable row level security;
alter table public.hammadde enable row level security;
alter table public.hammadde_fiyat enable row level security;
alter table public.recete enable row level security;
alter table public.recete_bilesen enable row level security;

revoke all on public.firma, public.firma_uyesi, public.sube, public.hammadde,
  public.hammadde_fiyat, public.recete, public.recete_bilesen from anon, authenticated;

grant select on public.firma to authenticated;
grant update (ad, hedef_oran, fiyat_adimi) on public.firma to authenticated;
grant select on public.firma_uyesi to authenticated;
grant select, insert, update, delete on public.sube, public.recete, public.recete_bilesen to authenticated;
grant select, insert, delete on public.hammadde to authenticated;
-- Fiyat yalnız fiyat_gir ile değişir; doğrudan güncellemede fiyat sütunları kapalı
grant update (ad, birim) on public.hammadde to authenticated;
grant update (fiyat, onceki_fiyat, fiyat_tarihi) on public.hammadde to authenticated;
grant select, insert on public.hammadde_fiyat to authenticated;

create policy firma_gor on public.firma for select to authenticated
  using (id in (select ozel.uye_firmalari()));
create policy firma_guncelle on public.firma for update to authenticated
  using (id in (select ozel.yonetici_firmalari()))
  with check (id in (select ozel.yonetici_firmalari()));

create policy uye_gor on public.firma_uyesi for select to authenticated
  using (firma_id in (select ozel.uye_firmalari()));

create policy sube_gor on public.sube for select to authenticated
  using (firma_id in (select ozel.uye_firmalari()));
create policy sube_ekle on public.sube for insert to authenticated
  with check (firma_id in (select ozel.yonetici_firmalari()));
create policy sube_guncelle on public.sube for update to authenticated
  using (firma_id in (select ozel.yonetici_firmalari()))
  with check (firma_id in (select ozel.yonetici_firmalari()));
create policy sube_sil on public.sube for delete to authenticated
  using (firma_id in (select ozel.yonetici_firmalari()));

create policy hammadde_gor on public.hammadde for select to authenticated
  using (firma_id in (select ozel.uye_firmalari()));
create policy hammadde_ekle on public.hammadde for insert to authenticated
  with check (firma_id in (select ozel.yonetici_firmalari()));
create policy hammadde_guncelle on public.hammadde for update to authenticated
  using (firma_id in (select ozel.yonetici_firmalari()))
  with check (firma_id in (select ozel.yonetici_firmalari()));
create policy hammadde_sil on public.hammadde for delete to authenticated
  using (firma_id in (select ozel.yonetici_firmalari()));

create policy hammadde_fiyat_gor on public.hammadde_fiyat for select to authenticated
  using (firma_id in (select ozel.uye_firmalari()));
create policy hammadde_fiyat_ekle on public.hammadde_fiyat for insert to authenticated
  with check (firma_id in (select ozel.yonetici_firmalari()));

create policy recete_gor on public.recete for select to authenticated
  using (firma_id in (select ozel.uye_firmalari()));
create policy recete_ekle on public.recete for insert to authenticated
  with check (firma_id in (select ozel.yonetici_firmalari()));
create policy recete_guncelle on public.recete for update to authenticated
  using (firma_id in (select ozel.yonetici_firmalari()))
  with check (firma_id in (select ozel.yonetici_firmalari()));
create policy recete_sil on public.recete for delete to authenticated
  using (firma_id in (select ozel.yonetici_firmalari()));

create policy bilesen_gor on public.recete_bilesen for select to authenticated
  using (firma_id in (select ozel.uye_firmalari()));
create policy bilesen_ekle on public.recete_bilesen for insert to authenticated
  with check (firma_id in (select ozel.yonetici_firmalari()));
create policy bilesen_guncelle on public.recete_bilesen for update to authenticated
  using (firma_id in (select ozel.yonetici_firmalari()))
  with check (firma_id in (select ozel.yonetici_firmalari()));
create policy bilesen_sil on public.recete_bilesen for delete to authenticated
  using (firma_id in (select ozel.yonetici_firmalari()));
