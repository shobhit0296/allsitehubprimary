'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { Site } from '@/lib/data';

interface SiteCardProps {
  site: Site;
  isBookmarked?: boolean;
  onToggleBookmark?: (id: string) => void;
  priority?: boolean;
  onVisit?: () => void;
}

const TAG_MAP: Record<string, { label: string; color: string; border: string }> = {
  trusted:    { label: 'TRUSTED',  color: '#a5b4fc', border: 'rgba(99,102,241,0.4)'  },
  featured:   { label: 'FEATURED', color: '#fcd34d', border: 'rgba(245,158,11,0.4)'  },
  new:        { label: 'NEW',      color: '#6ee7b7', border: 'rgba(16,185,129,0.4)'  },
  download:   { label: 'DOWNLOAD', color: '#22d3ee', border: 'rgba(34,211,238,0.4)'  },
  'ads-free': { label: 'ADS FREE', color: '#d8b4fe', border: 'rgba(168,85,247,0.4)'  },
};

interface SiteBrandConfig {
  displayName?: string;
  color: string;
  uppercase?: boolean;
  letterSpacing?: string;
}

// ── Exact Website Brand Colors & Names ──
const BRAND_CONFIGS: Record<string, SiteBrandConfig> = {
  // Movies & Shows
  '1shows.org': { displayName: '1Shows', color: '#38BDF8' },
  '1tube.org': { displayName: '1 Tube', color: '#A855F7' },
  '7movies.in': { displayName: '7 Movies', color: '#EF4444' },
  'cinezo.net': { displayName: 'CINEZO', color: '#3B82F6', uppercase: true },
  '1flex.org': { displayName: '1Flex', color: '#EF4444' },
  'shuttletv.su': { displayName: 'shuttleTV', color: '#818CF8' },
  'youshows.org': { displayName: 'YOUSHOWS', color: '#38BDF8', uppercase: true },
  'flixhub.studio': { displayName: 'FlixHub', color: '#EF4444' },
  'primeshows.org': { displayName: 'PrimeShows', color: '#0EA5E9' },
  'flixeo.tv': { displayName: 'FLIXEO', color: '#8B5CF6', uppercase: true },
  'vuflix.co': { displayName: 'Vuflix', color: '#38BDF8' },
  '7reels.cc': { displayName: '7reels', color: '#FF9A2E' },
  'pixelflix.cc': { displayName: 'Pixel Flix', color: '#06B6D4' },
  'anicine.xyz': { displayName: 'ANICINE', color: '#F43F5E', uppercase: true },
  'flixhub.aniflix.uno': { displayName: 'FlixHub', color: '#E11D48' },
  'nippleflix.org': { displayName: 'NIPPLEFLIX', color: '#EC4899', uppercase: true },
  'cinehd.vc': { displayName: 'CineHD', color: '#60A5FA' },
  'mkvbase.site': { displayName: 'MKVBase', color: '#38BDF8' },
  'bingr.one': { displayName: 'Bingr', color: '#6366F1' },
  'toflix.co': { displayName: 'TOFLIX', color: '#E50914', uppercase: true },
  'streamr.dpdns.org': { displayName: 'Streamr', color: '#A855F7' },
  'netshows.xyz': { displayName: 'NETSHOWS', color: '#3B82F6', uppercase: true },
  'thugtv.online': { displayName: 'THUGTV', color: '#10B981', uppercase: true },
  'arrowtv.net': { displayName: 'ARROW TV', color: '#0EA5E9', uppercase: true },
  'streamo.st': { displayName: 'Streamo', color: '#38BDF8' },
  'zoryva.me': { displayName: 'ZORYVA', color: '#8B5CF6', uppercase: true },
  'moviesnet.site': { displayName: 'MoviesNet', color: '#E8B86D', uppercase: false },
  'freewebstuff.site': { displayName: 'FreeWebStuff', color: '#38BDF8', uppercase: false },
  'vumeto.live': { displayName: 'Vumeto', color: '#9869FA', uppercase: false },
  'vumeto.com': { displayName: 'Vumeto', color: '#9869FA', uppercase: false },
  'desicinemas.pk': { displayName: 'DesiCinemas', color: '#F59E0B' },
  'new1.bollyflix.tours': { displayName: 'BollyFlix', color: '#EF4444' },
  'vegamovies.market': { displayName: 'Vegamovies', color: '#10B981' },
  'moviesmod.free': { displayName: 'MoviesMod', color: '#3B82F6' },
  'movies4u.kg': { displayName: 'Movies4U', color: '#EC4899' },
  'moviesbazar.su': { displayName: 'MoviesBazar', color: '#8B5CF6' },
  '1flow.st': { displayName: '1Flow', color: '#EF4444' },
  'cinelite.st': { displayName: 'CineLite', color: '#DC2626' },
  'primeflix.to': { displayName: 'PrimeFlix', color: '#EF4444' },
  'onlyflix.to': { displayName: 'OnlyFlix', color: '#E2E8F0', uppercase: true },
  'lemovie.site': { displayName: 'LeMovie', color: '#84CC16' },
  'bingr.st': { displayName: 'Bingr', color: '#60A5FA' },
  'atlantic.bz': { displayName: 'Atlantic', color: '#38BDF8' },
  'cinejoy.pk': { displayName: 'Cinejoy', color: '#A3E635' },

  // Anime
  'anitaku.io': { displayName: 'ANITAKU', color: '#F59E0B', uppercase: true },
  'enma.lol': { displayName: 'ENMA', color: '#F97316', uppercase: true },
  'yenime.net': { displayName: 'YENIME', color: '#A855F7', uppercase: true },
  'anishows.org': { displayName: 'Anishows', color: '#06B6D4', uppercase: false },
  'animetvplus.xyz': { displayName: 'ANIME TV', color: '#F43F5E', uppercase: true },
  'kaa.lt': { displayName: 'KAA', color: '#8B5CF6', uppercase: true },
  'justanime.to': { displayName: 'JustAnime', color: '#EF4444' },
  'animesalt.link': { displayName: 'AnimeSalt', color: '#C026D3' },
  'senpaiflix.fun': { displayName: 'SenpaiFlix', color: '#EC4899' },
  'animextrons.co.in': { displayName: 'ANIFIX', color: '#E50914', uppercase: true },
  'anikototv.to': { displayName: 'Anikoto TV', color: '#55C8FC' },
  'watchanimez.me': { displayName: 'WatchAnimeX', color: '#A78BFA' },
  'aniwaves.ru': { displayName: 'AniWaves', color: '#8B5CF6' },
  'aniflix.uno': { displayName: 'AniFlix', color: '#F43F5E' },
  'animerulz.co.in': { displayName: 'AnimeRulz', color: '#F59E0B' },
  'dub.animeplay.icu': { displayName: 'Anime Play', color: '#38BDF8' },
  'hianime.at': { displayName: 'HiAnime', color: '#FF70A6' },
  'animetsu.site': { displayName: 'Animetsu', color: '#E2E8F0', uppercase: true },
  'watchanimeworld.one': { displayName: 'WatchAnimeWorld', color: '#F59E0B' },
  'toonworld4all.me': { displayName: 'ToonWorld4All', color: '#38BDF8' },
  'desidubanime.me': { displayName: 'DesiDubAnime', color: '#EC4899' },
  'animelok.cc': { displayName: 'Anime Lok', color: '#8B5CF6' },
  'rareanimes.foo': { displayName: 'RareToons India', color: '#EF4444' },
  'kartoons.to': { displayName: 'Kartoons', color: '#10B981' },

  // Manga
  'mangaball.net': { displayName: 'MANGABALL', color: '#EF4444', uppercase: true },
  'comick.dev': { displayName: 'ComicK', color: '#8B5CF6' },
  'qtoon.org': { displayName: 'Q TOON', color: '#D946EF', uppercase: true },
  'weebcentral.com': { displayName: 'WEEB CENTRAL', color: '#06B6D4', uppercase: true },
  'kingofshojo.com': { displayName: 'KING OF SHOJO', color: '#EC4899', uppercase: true },
  'webtoons.com': { displayName: 'WEBTOON', color: '#00DC64', uppercase: true },
  'anireads.cc': { displayName: 'Manga Reader', color: '#818CF8' },
  'mangadex.org': { displayName: 'MangaDex', color: '#FF6740' },
  'mangafire.to': { displayName: 'MangaFire', color: '#FF5E00' },
  'asurascans.com': { displayName: 'Asura Comic', color: '#9333EA' },
  'mangagoku.com': { displayName: 'MangaKakalot', color: '#F97316' },
  'mangabuddy1.co.uk': { displayName: 'MangaBuddy', color: '#3B82F6' },
  'readcomicsonline.ru': { displayName: 'ReadComicOnline', color: '#E50914' },
  'mangahub.io': { displayName: 'MangaHub', color: '#10B981' },
  'allmanga.to': { displayName: 'AllManga', color: '#06B6D4' },
  'mangakatana.com': { displayName: 'MangaKatana', color: '#EC4899' },
  'atsu.moe': { displayName: 'Atsu', color: '#8B5CF6' },
  'comix.to': { displayName: 'Comix', color: '#A855F7' },

  // Live TV & Sports
  'ondemand.st': { displayName: 'ONDEMAND', color: '#10B981', uppercase: true },
  'thestreameast.top': { displayName: 'STREAM EAST', color: '#F97316', uppercase: true },
  'stmify.com': { displayName: 'STMIFY', color: '#3B82F6', uppercase: true },
  'famelack.com': { displayName: 'Famelack', color: '#F59E0B' },
  'publiciptv.com': { displayName: 'Public IPTV', color: '#10B981' },
  'en97.sportplus.watch': { displayName: 'SPORTPLUS', color: '#22C55E', uppercase: true },
  'streameastnow.net': { displayName: 'STREAM KING', color: '#B91C1C', uppercase: true },
  'streamking.cx': { displayName: 'STREAM KING', color: '#B91C1C', uppercase: true },
  'fancode.com': { displayName: 'FanCode', color: '#FF4A00', uppercase: false },
  'cinevid.st': { displayName: 'CINEVID', color: '#E50914', uppercase: true },
  'thedaddy.li': { displayName: 'DaddyLive', color: '#EF4444' },
  'streamed.pk': { displayName: 'Streamed.PK', color: '#38BDF8' },
  'thetvapp.plus': { displayName: 'TheTVApp', color: '#3B82F6' },
  'ntv.cx': { displayName: 'NTVStream', color: '#10B981' },
  'v2.sportsurge.net': { displayName: 'SportSurge', color: '#F97316' },
  'ppv.st': { displayName: 'PPV.TO', color: '#A855F7' },
  'sportsbite.org': { displayName: 'Sportsbite', color: '#22C55E' },
  'streameast.cool': { displayName: 'iStreamEast', color: '#06B6D4' },
  'freetvgarden.com': { displayName: 'FreeTVGarden', color: '#14B8A6' },
  'goalzen.site': { displayName: 'GoalZen', color: '#EC4899' },

  // Paid
  'netflix.com': { displayName: 'Netflix', color: '#E50914' },
  'hotstar.com': { displayName: 'Disney+ Hotstar', color: '#0063E5' },
  'hbomax.com': { displayName: 'Max', color: '#002BE7' },
  'tv.apple.com': { displayName: 'Apple TV+', color: '#FFFFFF' },
  'primevideo.com': { displayName: 'Prime Video', color: '#00A8E1' },
  'sso.crunchyroll.com': { displayName: 'Crunchyroll', color: '#F47521' },
  'crunchyroll.com': { displayName: 'Crunchyroll', color: '#F47521' },
  'peacocktv.com': { displayName: 'Peacock', color: '#00A4E4' },
  'shudder.com': { displayName: 'Shudder', color: '#EF4444' },
  'auth.hulu.com': { displayName: 'Hulu', color: '#1CE783' },
  'hulu.com': { displayName: 'Hulu', color: '#1CE783' },
  'paramountplus.com': { displayName: 'Paramount+', color: '#0064FF' },
  'mgmplus.com': { displayName: 'MGM+', color: '#E5A823' },
  'amcplus.com': { displayName: 'AMC+', color: '#00D1FF' },
  'disneyplus.com': { displayName: 'Disney+', color: '#60A5FA' },

  // Apps
  'netmirror.gg': { displayName: 'NET MIRROR', color: '#E50914', uppercase: true },
  'moviesbox.com.co': { displayName: 'MovieBox', color: '#00D2FF' },
  'pikashowtv.in': { displayName: 'PIKASHOWS', color: '#F97316', uppercase: true },
  'playtorrio.pages.dev': { displayName: 'PlayTorrio', color: '#8B5CF6' },
  'youcineapkpro.com': { displayName: 'YOU CINE', color: '#EF4444', uppercase: true },
  'onstreamapks.app': { displayName: 'OnStream', color: '#84CC16' },
  'vysetv.cc': { displayName: 'VyseTV', color: '#8B5CF6' },
  'beetvs.com.co': { displayName: 'BeeTV', color: '#F59E0B' },
  'hdobox.net': { displayName: 'HDO Box', color: '#38BDF8' },
  'mobiflix.net': { displayName: 'MobiFlix', color: '#EF4444' },
  'playfy.live': { displayName: 'PlayFy', color: '#10B981' },
  'uvotv.com': { displayName: 'UVOtv', color: '#EC4899' },
  'anivortex.in': { displayName: 'AniVortex', color: '#E2E8F0' },

  // Download
  'fitgirl-repacks.site': { displayName: 'FITGIRL REPACKS', color: '#EC4899', uppercase: true },
  'hdhub4u.bi': { displayName: 'HDHub4U', color: '#EF4444' },
  'filecr.com': { displayName: 'FileCR', color: '#14B8A6' },
  'filmyfly.bingo': { displayName: 'FilmyFly', color: '#00E5FF' },

  // Games
  'crazygames.com': { displayName: 'CrazyGames', color: '#A855F7', uppercase: true },
  'ankergames.net': { displayName: 'Anker Games', color: '#29A6E9', uppercase: true },
  'gamebounty.st': { displayName: 'GameBounty', color: '#E2E8F0' },
  'kryo.to': { displayName: 'Kryo', color: '#38BDF8' },
  'zeigames.com': { displayName: 'ZeiGames', color: '#EC4899' },
  'gload.to': { displayName: 'GLoad', color: '#38BDF8' },
  'the-dark-games.com': { displayName: 'The Dark Games', color: '#F97316' },
  'kaoskrew.org': { displayName: 'KaOs Krew', color: '#F43F5E' },
  'm4ckd0ge-repacks.site': { displayName: 'M4CKD0GE Repacks', color: '#A855F7' },
  'klisza.uk': { displayName: 'Klisza', color: '#F472B6' },
  'thegamingemporium.com': { displayName: 'The Gaming Emporium', color: '#10B981' },
};

const VIBRANT_PALETTE = [
  '#38BDF8', '#F43F5E', '#A855F7', '#10B981',
  '#F59E0B', '#EC4899', '#06B6D4', '#818CF8',
  '#F97316', '#60A5FA', '#14B8A6', '#FB7185',
];

const BRAND_ENTRIES = Object.entries(BRAND_CONFIGS);

const LOGO_CLASS_MAP: Record<string, string> = {
  '1shows_org': 'sc-logo-img--1shows',
  'bingr_one': 'sc-logo-img--bingr',
  'enma_lol': 'sc-logo-img--enma',
  'anishows_org': 'sc-logo-img--anishows',
  'animetvplus_xyz': 'sc-logo-img--animetv',
  'kaa_lt': 'sc-logo-img--kaa',
  'anicine_xyz': 'sc-logo-img--anicine',
  '1flex_org': 'sc-logo-img--1flex',
  '1tube_org': 'sc-logo-img--1tube',
  'justanime_to': 'sc-logo-img--justanime',
  'animesalt_link': 'sc-logo-img--animesalt',
  'senpaiflix_fun': 'sc-logo-img--senpaiflix',
  'animextrons_co_in': 'sc-logo-img--animextrons',
  'anikototv_to': 'sc-logo-img--anikoto',
  'aniwaves_ru': 'sc-logo-img--aniwaves',
  'watchanimez_me': 'sc-logo-img--watchanimex',
  'animerulz_co_in': 'sc-logo-img--animerulz',
  'dub_animeplay_icu': 'sc-logo-img--animeplay',
  'hianime_at': 'sc-logo-img--hianime',
  'animetsu_site': 'sc-logo-img--animetsu',
  'netflix_com': 'sc-logo-img--netflix',
  'hotstar_com': 'sc-logo-img--hotstar',
  'hbomax_com': 'sc-logo-img--max',
  'tv_apple_com': 'sc-logo-img--appletv',
  'primevideo_com': 'sc-logo-img--primevideo',
  'sso_crunchyroll_com': 'sc-logo-img--crunchyroll',
  'crunchyroll_com': 'sc-logo-img--crunchyroll',
  'peacocktv_com': 'sc-logo-img--peacock',
  'shudder_com': 'sc-logo-img--shudder',
  'auth_hulu_com': 'sc-logo-img--hulu',
  'hulu_com': 'sc-logo-img--hulu',
  'paramountplus_com': 'sc-logo-img--paramount',
  'mgmplus_com': 'sc-logo-img--mgm',
  'amcplus_com': 'sc-logo-img--amc',
  'cinevid_st': 'sc-logo-img--cinevid',
  'ondemand_st': 'sc-logo-img--ondemand',
  'thestreameast_top': 'sc-logo-img--streameast',
  'streameastnow_net': 'sc-logo-img--streamking',
  'streamking_cx': 'sc-logo-img--streamking',
  'pikashowtv_in': 'sc-logo-img--pikashow',
  'youcineapkpro_com': 'sc-logo-img--youcine',
  'reeflix_st': 'sc-logo-img--reeflix',
  'mkvbase_site': 'sc-favicon-icon--mkvbase',
  'netmirror_gg': 'sc-logo-img--netmirror',
  'moviesbox_com_co': 'sc-logo-img--moviesbox',
  'playtorrio_pages_dev': 'sc-logo-img--playtorrio',
  'arrowtv_net': 'sc-logo-img--arrowtv',
  'filecr_com': 'sc-logo-img--filecr',
  'filmyfly_bingo': 'sc-logo-img--filmyfly',
  'hdhub4u_bi': 'sc-logo-img--hdhub',
  'fitgirl_repacks_site': 'sc-logo-img--fitgirl',
  'crazygames_com': 'sc-logo-img--crazygames',
  'ankergames_net': 'sc-logo-img--ankergames',
  'onstreamapks_app': 'sc-logo-img--onstream',
  'comick_dev': 'sc-logo-img--comick',
  'publiciptv_com': 'sc-logo-img--publiciptv',
  'famelack_com': 'sc-logo-img--famelack',
  'mangaball_net': 'sc-logo-img--mangaball',
  'zoryva_me': 'sc-logo-img--zoryva_me',
  'moviesnet_site': 'sc-logo-img--moviesnet_site',
  'freewebstuff_site': 'sc-logo-img--freewebstuff_site',
  'vumeto_live': 'sc-logo-img--vumeto',
  'vumeto_com': 'sc-logo-img--vumeto',
  'vumeto': 'sc-logo-img--vumeto',
  'anitaku_io': 'sc-logo-img--anitaku',
  'mangafire_to': 'sc-logo-img--mangafire',
  'asurascans_com': 'sc-logo-img--asurascans',
  'mangagoku_com': 'sc-logo-img--mangagoku',
  'mangabuddy1_co_uk': 'sc-logo-img--mangabuddy',
  'readcomicsonline_ru': 'sc-logo-img--readcomicsonline',
  'mangahub_io': 'sc-logo-img--mangahub',
  'allmanga_to': 'sc-logo-img--allmanga',
  'mangakatana_com': 'sc-logo-img--mangakatana',
  'atsu_moe': 'sc-logo-img--atsu',
  'comix_to': 'sc-logo-img--comix',
  'thedaddy_li': 'sc-logo-img--daddylive',
  'streamed_pk': 'sc-logo-img--streamedpk',
  'thetvapp_plus': 'sc-logo-img--thetvapp',
  'ntv_cx': 'sc-logo-img--ntvcx',
  'v2_sportsurge_net': 'sc-logo-img--sportsurge',
  'ppv_st': 'sc-logo-img--ppvto',
  'sportsbite_org': 'sc-logo-img--sportsbite',
  'streameast_cool': 'sc-logo-img--istreameast',
  'freetvgarden_com': 'sc-logo-img--freetvgarden',
  'goalzen_site': 'sc-logo-img--goalzen',
  'vysetv_cc': 'sc-logo-img--vysetv',
  'mobiflix_net': 'sc-logo-img--mobiflix',
  'uvotv_com': 'sc-logo-img--uvotv',
  'desicinemas_pk': 'sc-logo-img--desicinemas',
  'new1_bollyflix_tours': 'sc-logo-img--bollyflix',
  'vegamovies_market': 'sc-logo-img--vegamovies',
  'moviesmod_free': 'sc-logo-img--moviesmod',
  'movies4u_kg': 'sc-logo-img--movies4u',
  'moviesbazar_su': 'sc-logo-img--moviesbazar',
  'watchanimeworld_one': 'sc-logo-img--watchanimeworld',
  'toonworld4all_me': 'sc-logo-img--toonworld4all',
  'desidubanime_me': 'sc-logo-img--desidubanime',
  'animelok_cc': 'sc-logo-img--animelok',
  'rareanimes_foo': 'sc-logo-img--raretoons',
  'kartoons_to': 'sc-logo-img--kartoons',
  'zeigames_com': 'sc-logo-img--zeigames',
  'gload_to': 'sc-logo-img--gload',
  'the_dark_games_com': 'sc-logo-img--thedarkgames',
  'kaoskrew_org': 'sc-logo-img--kaoskrew',
  'm4ckd0ge_repacks_site': 'sc-logo-img--m4ckd0ge',
  'kryo_to': 'sc-logo-img--kryo',
  'klisza_uk': 'sc-logo-img--klisza',
  'thegamingemporium_com': 'sc-logo-img--tge',
  'beetvs_com_co': 'sc-logo-img--beetv',
  'hdobox_net': 'sc-logo-img--hdobox',
  'playfy_live': 'sc-logo-img--playfy',
  'anivortex_in': 'sc-logo-img--anivortex',
};

function getSiteBrand(domain: string, rawName: string): { displayName: string; color: string; letterSpacing?: string; uppercase?: boolean } {
  const cleanDomain = domain.toLowerCase();
  const trimmedName = rawName.trim();

  const exactCfg = BRAND_CONFIGS[cleanDomain];
  if (exactCfg) {
    return {
      displayName: trimmedName || exactCfg.displayName || domain,
      color: exactCfg.color,
      letterSpacing: exactCfg.letterSpacing,
      uppercase: exactCfg.uppercase,
    };
  }

  for (let i = 0; i < BRAND_ENTRIES.length; i++) {
    const [key, cfg] = BRAND_ENTRIES[i];
    if (cleanDomain.includes(key) || key.includes(cleanDomain)) {
      return {
        displayName: trimmedName || cfg.displayName || domain,
        color: cfg.color,
        letterSpacing: cfg.letterSpacing,
        uppercase: cfg.uppercase,
      };
    }
  }

  let hash = 0;
  const str = domain || rawName;
  for (let i = 0; i < str.length; i++) hash += str.charCodeAt(i);
  const color = VIBRANT_PALETTE[Math.abs(hash) % VIBRANT_PALETTE.length];

  return { displayName: trimmedName || domain, color };
}

const FORCE_LOCKUP_LOGOS = new Set([
  'mkvbase_site',
]);

// Known horizontal wordmark logos that already include site name and text
const KNOWN_WIDE_LOGOS = new Set([
  '1flex_org', '1shows_org', '1tube_org', '7movies_in', '7reels_cc', 'amcplus_com', 'anicine_xyz', 'anikototv_to', 'animesalt_link', 'anitaku_io', 'animetvplus_xyz', 'animextrons_co_in', 'animerulz_co_in', 'animetsu_site', 'anireads_cc', 'anishows_org', 'aniwatch_to', 'aniwaves_ru',
  'ankergames_net', 'arrowtv_net', 'auth_hulu_com', 'bingr_one', 'cinehd_vc', 'cinevid_st', 'cinezo_net', 'comick_dev', 'crazygames_com', 'crunchyroll_com', 'disneyplus_com', 'dub_animeplay_icu', 'en97_sportplus_watch', 'enma_lol', 'famelack_com', 'fancode_com', 'filecr_com', 'filmyfly_bingo', 'fitgirl_repacks_site', 'flixani_studio', 'flixhub_aniflix_uno', 'flixhub_studio', 'fubo_tv', 'hbomax_com', 'hdhub4u_bi', 'hianime_at', 'hotstar_com',
  'hulu_com', 'justanime_to', 'kaa_lt', 'kingofshojo_com', 'mangaball_net', 'mgmplus_com', 'moviesbox_com_co', 'netflix_com', 'netmirror_gg', 'netshows_xyz', 'nippleflix_org', 'ondemand_st', 'onstreamapks_app', 'paramountplus_com', 'peacocktv_com',
  'pluto_tv', 'pikashowtv_in', 'playtorrio_pages_dev', 'primeshows_org', 'primevideo_com', 'publiciptv_com', 'qtoon_org', 'senpaiflix_fun', 'shudder_com', 'shuttletv_su', 'sling_com', 'sportplus_watch', 'sso_crunchyroll_com', 'stmify_com', 'streameastnow_net', 'streamking_cx', 'streamo_st', 'streamr_dpdns_org', 'thestreameast_top', 'thugtv_online',
  'tv_apple_com', 'vuflix_co', 'watchanimez_me', 'webtoons_com', 'weebcentral_com', 'yenime_net', 'youcineapkpro_com', 'youshows_org', 'zoryva_me', 'moviesnet_site', 'vumeto_live', 'vumeto_com',
  'mangafire_to', 'asurascans_com', 'mangabuddy1_co_uk', 'readcomicsonline_ru', 'mangahub_io', 'allmanga_to', 'mangakatana_com', 'atsu_moe', 'comix_to',
  'thedaddy_li', 'streamed_pk', 'thetvapp_plus', 'ntv_cx', 'v2_sportsurge_net', 'ppv_st', 'sportsbite_org', 'streameast_cool', 'freetvgarden_com', 'goalzen_site',
  'vysetv_cc', 'mobiflix_net', 'uvotv_com',
  'desicinemas_pk', 'new1_bollyflix_tours', 'vegamovies_market', 'moviesmod_free', 'movies4u_kg', 'moviesbazar_su',
  '1flow_st', 'cinelite_st', 'primeflix_to', 'onlyflix_to', 'lemovie_site', 'bingr_st', 'atlantic_bz', 'cinejoy_pk',
  'watchanimeworld_one', 'toonworld4all_me', 'desidubanime_me', 'animelok_cc', 'rareanimes_foo', 'kartoons_to',
  'zeigames_com', 'gload_to', 'the_dark_games_com', 'kaoskrew_org', 'm4ckd0ge_repacks_site', 'kryo_to', 'klisza_uk', 'thegamingemporium_com',
  'beetvs_com_co', 'hdobox_net', 'playfy_live', 'anivortex_in',
]);

function isImageLikeUrl(url: string): boolean {
  if (!url) return false;
  const lower = url.toLowerCase().trim();
  if (lower.startsWith('data:image/')) return true;
  if (lower.startsWith('/logos/') || lower.startsWith('/api/site-logo/')) return true;
  if (lower.includes('google.com/s2/favicons') || lower.includes('icon.horse') || lower.includes('duckduckgo.com/ip3/')) return true;
  try {
    const parsed = new URL(lower.startsWith('http') ? lower : `https://${lower}`);
    const pathname = parsed.pathname;
    if (pathname === '/' || pathname === '') return false;
    if (/\.(png|svg|webp|jpe?g|ico|gif|avif)($|\?)/i.test(pathname + parsed.search)) return true;
    if (/cloudinary|imgur|postimg|ibb\.co|discordapp|githubusercontent/i.test(parsed.hostname)) return true;
    if (/logo|favicon|brand|icon|asset/i.test(pathname)) return true;
  } catch {
    return false;
  }
  return true;
}

function resolveInitialLogo(domain: string, faviconUrl?: string): string {
  const stem = domain.toLowerCase().replace(/[^a-z0-9]/gi, '_');
  if (faviconUrl && isImageLikeUrl(faviconUrl)) return faviconUrl.trim();
  if (['vumeto_live', 'vumeto_com', 'vumeto'].includes(stem)) return '/logos/vumeto_live.webp?v=4';
  return `/logos/${stem}.png`;
}

const SiteCard = React.memo(function SiteCard({
  site,
  isBookmarked = false,
  onToggleBookmark,
  priority = false,
  onVisit,
}: SiteCardProps) {
  const tagKeys: string[] = [];
  if (site.tags?.length) {
    for (const t of site.tags) {
      if (TAG_MAP[t] && !tagKeys.includes(t)) tagKeys.push(t);
    }
  }
  if (site.isTrusted && !tagKeys.includes('trusted')) tagKeys.push('trusted');
  if (site.isFeatured && !tagKeys.includes('featured')) tagKeys.push('featured');
  if (site.isNew && !tagKeys.includes('new')) tagKeys.push('new');
  if (site.isDownload && !tagKeys.includes('download')) tagKeys.push('download');
  if (site.isAdsFree && !tagKeys.includes('ads-free')) tagKeys.push('ads-free');
  const activeTags = tagKeys.map(k => ({ key: k, ...TAG_MAP[k] }));
  const isIndiaSite = Boolean(
    site.tags?.includes('in') ||
    (site.regions?.includes('IN') && !site.regions?.includes('Global'))
  );

  const domain = (site.domain || site.url)
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .split('/')[0];

  const brand = getSiteBrand(domain, site.name);
  const isLong = brand.displayName.length > 11;
  const isVeryLong = brand.displayName.length > 15;
  const nameClass = `sc-name${isVeryLong ? ' sc-name--xlong' : isLong ? ' sc-name--long' : ''}`;

  const stem = domain.toLowerCase().replace(/[^a-z0-9]/gi, '_');

  // Check if site has an admin-updated custom logo or known wide logo:
  // If true, card displays ONLY this logo (centered standalone), hiding any text name.
  const hasCustomLogo = Boolean(
    !FORCE_LOCKUP_LOGOS.has(stem) &&
    (site.customLogo ||
      (site.faviconUrl &&
        site.faviconUrl.trim() &&
        isImageLikeUrl(site.faviconUrl) &&
        !site.faviconUrl.includes('google.com/s2/favicons')))
  );

  const [logoSrc, setLogoSrc] = useState<string>(() => resolveInitialLogo(domain, site.faviconUrl));
  const [logoFailed, setLogoFailed] = useState<boolean>(false);
  const [logoLoaded, setLogoLoaded] = useState<boolean>(false);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [isWide, setIsWide] = useState<boolean>(() => {
    if (site.faviconUrl && site.faviconUrl.includes('google.com/s2/favicons')) return false;
    return hasCustomLogo || KNOWN_WIDE_LOGOS.has(stem);
  });

  // Skip redundant initial-mount state sync; only reset when logo props change after mount
  const isInitialMountRef = useRef(true);
  useEffect(() => {
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      // Fast path: if browser already cached the image before hydration, hide skeleton instantly
      if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
        setLogoLoaded(true);
      }
      return;
    }
    setLogoSrc(resolveInitialLogo(domain, site.faviconUrl));
    setLogoFailed(false);
    setLogoLoaded(false);
    setIsWide(
      hasCustomLogo ||
      KNOWN_WIDE_LOGOS.has(stem)
    );
  }, [domain, site.faviconUrl, site.customLogo, stem, hasCustomLogo]);

  // Also clear skeleton if a fallback logoSrc hits browser cache immediately
  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLogoLoaded(true);
    }
  }, [logoSrc]);

  const handleImageLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    setLogoLoaded(true);
    if (img.naturalWidth && img.naturalHeight) {
      if (hasCustomLogo || KNOWN_WIDE_LOGOS.has(stem)) {
        setIsWide(true);
        return;
      }
      const ratio = img.naturalWidth / img.naturalHeight;
      // Auto-adapt: wide wordmarks (ratio >= 1.65) render standalone centered,
      // square/tall icons (ratio < 1.65) render in lockup with brand name
      setIsWide(ratio >= 1.65);
    }
  }, [hasCustomLogo, stem]);

  const handleImageError = useCallback(() => {
    const stemLogo = `/logos/${stem}.png`;
    if (
      !logoSrc.endsWith('.png') &&
      !logoSrc.includes('google.com/s2/favicons') &&
      !logoSrc.includes('duckduckgo.com/ip3') &&
      !logoSrc.includes('icon.horse')
    ) {
      setLogoLoaded(false);
      setLogoSrc(stemLogo);
    } else if (!logoSrc.includes('google.com/s2/favicons') && !logoSrc.includes('duckduckgo.com/ip3') && !logoSrc.includes('icon.horse')) {
      setLogoLoaded(false);
      setLogoSrc(`https://www.google.com/s2/favicons?domain=${domain}&sz=256`);
      setIsWide(false);
    } else if (logoSrc.includes('google.com/s2/favicons')) {
      setLogoLoaded(false);
      setLogoSrc(`https://icons.duckduckgo.com/ip3/${domain}.ico`);
      setIsWide(false);
    } else if (logoSrc.includes('duckduckgo.com/ip3')) {
      setLogoLoaded(false);
      setLogoSrc(`https://icon.horse/icon/${domain}`);
      setIsWide(false);
    } else {
      setLogoFailed(true);
      setLogoLoaded(true);
    }
  }, [stem, logoSrc, domain]);

  const logoModifierClass = LOGO_CLASS_MAP[stem];
  const imgLoading = priority ? 'eager' : 'lazy';
  const imgFetchPriority = priority ? 'high' : 'low';

  return (
    <a
      href={site.url}
      onClick={onVisit}
      target="_blank"
      rel="noopener noreferrer"
      data-no-ad={
        site.domain?.includes('moviesnet.site') ||
        site.url?.includes('moviesnet.site') ||
        site.domain?.includes('freewebstuff.site') ||
        site.url?.includes('freewebstuff.site')
          ? "true"
          : undefined
      }
      aria-label={`Visit ${brand.displayName}`}
      className="sc-card"
      style={{
        ['--brand-accent' as string]: brand.color,
      }}
    >
      {/* ── Row 1: Status badge + IN Badge + Bookmark Star ── */}
      <div className="sc-toprow">
        <div className="flex items-center gap-1 min-w-0 flex-wrap">
          {activeTags.map(tag => (
            <span
              key={tag.key}
              className="sc-badge"
              style={{
                color: tag.color,
                borderColor: tag.border,
                background: `${tag.color}14`,
              }}
            >
              {tag.label}
            </span>
          ))}

          {isIndiaSite && (
            <span
              className="sc-badge sc-badge--in"
              title="India / Hindi & Dual Audio"
              aria-label="India"
            >
              <svg width="11" height="8" viewBox="0 0 12 9" className="sc-in-flag" aria-hidden="true">
                <rect width="12" height="3" y="0" fill="#FF9933" rx="0.5" />
                <rect width="12" height="3" y="3" fill="#FFFFFF" />
                <rect width="12" height="3" y="6" fill="#138808" rx="0.5" />
                <circle cx="6" cy="4.5" r="1.1" fill="#000080" />
              </svg>
              <span>IN</span>
            </span>
          )}
        </div>

        {onToggleBookmark && (
          <button
            type="button"
            className={`sc-star${isBookmarked ? ' sc-star--active' : ''}`}
            aria-label={isBookmarked ? `Remove ${brand.displayName} from favorites` : `Add ${brand.displayName} to favorites`}
            title={isBookmarked ? 'Remove from favorites' : 'Add to favorites'}
            onClick={e => {
              e.preventDefault();
              e.stopPropagation();
              onToggleBookmark(site.id);
            }}
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill={isBookmarked ? '#f59e0b' : 'none'}
              stroke={isBookmarked ? '#f59e0b' : 'currentColor'}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          </button>
        )}
      </div>

      {/* ── Row 2: Website Logo / Brand Identity (Auto-Harmonized + Slow-Net Skeleton) ── */}
      <div className="sc-center-wrap">
        {!logoFailed ? (
          isWide ? (
            /* High-Res Horizontal Wordmark Logo (Netflix, Disney+, CineHD, etc.) */
            <>
              <div
                className={`sc-logo-skel${logoLoaded ? ' sc-logo-skel--hidden' : ''}`}
                aria-hidden="true"
              >
                <div className="sc-logo-skel-pill" />
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={imgRef}
                src={logoSrc}
                alt={`${brand.displayName} logo`}
                loading={imgLoading}
                fetchPriority={imgFetchPriority}
                decoding="async"
                className={`${logoModifierClass ? `sc-logo-img ${logoModifierClass}` : 'sc-logo-img'} sc-logo-media ${logoLoaded ? 'sc-logo-media--ready' : 'sc-logo-media--loading'}`}
                onLoad={handleImageLoad}
                onError={handleImageError}
              />
            </>
          ) : (
            /* Icon + Brand Name lockup for square/compact logos (Dulo, Stigstream, 1Flex, Comick, etc.) */
            <div className="sc-brand-lockup">
              <div className="relative flex items-center justify-center shrink-0">
                {!logoLoaded && (
                  <div
                    className="sk-bone sc-logo-skel-icon absolute inset-0 m-auto"
                    aria-hidden="true"
                  />
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  ref={imgRef}
                  src={logoSrc}
                  alt={`${brand.displayName} icon`}
                  width={38}
                  height={38}
                  loading={imgLoading}
                  fetchPriority={imgFetchPriority}
                  decoding="async"
                  className={`${logoModifierClass ? `sc-favicon-icon ${logoModifierClass}` : 'sc-favicon-icon'} sc-logo-media ${logoLoaded ? 'sc-logo-media--ready' : 'sc-logo-media--loading'}`}
                  onLoad={handleImageLoad}
                  onError={handleImageError}
                />
              </div>
              <span
                className={nameClass}
                title={brand.displayName}
                style={{
                  color: brand.color,
                  letterSpacing: brand.letterSpacing || (isVeryLong ? '-0.01em' : isLong ? '-0.018em' : '-0.025em'),
                  textTransform: brand.uppercase ? 'uppercase' : 'none',
                }}
              >
                {brand.displayName}
              </span>
            </div>
          )
        ) : (
          /* High-Contrast Typography Fallback if Image Fails to Load */
          <span
            className={nameClass}
            title={brand.displayName}
            style={{
              color: brand.color,
              letterSpacing: brand.letterSpacing || (isVeryLong ? '-0.01em' : isLong ? '-0.018em' : '-0.025em'),
              textTransform: brand.uppercase ? 'uppercase' : 'none',
            }}
          >
            {brand.displayName}
          </span>
        )}
      </div>

      {/* ── Row 3: Domain URL (Clean and minimal) ── */}
      <div className="sc-domain">
        <div className="sc-domain-left">
          <svg
            width="10.5"
            height="10.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="shrink-0 opacity-55"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="2" y1="12" x2="22" y2="12" />
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
          </svg>
          <span className="truncate">{domain}</span>
        </div>
      </div>
    </a>
  );
});

export default SiteCard;
