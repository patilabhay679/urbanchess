<script lang="ts">
  import { onMount } from 'svelte';
  import { AD_CONFIG } from '$lib/config/ads';

  interface Props {
    slot: string;
    format?: 'auto' | 'rectangle' | 'vertical' | 'horizontal';
    style?: string;
    className?: string;
  }

  let { slot, format = 'auto', style: inlineStyle = '', className = '' }: Props = $props();

  let adReady = $state(false);
  let scriptLoaded = $state(false);

  onMount(() => {
    if (!AD_CONFIG.isConfigured) return;

    if (!document.querySelector('script[src*="adsbygoogle"]')) {
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${AD_CONFIG.publisherId}`;
      script.crossOrigin = 'anonymous';
      script.onload = () => { scriptLoaded = true; };
      document.head.appendChild(script);
    } else {
      scriptLoaded = true;
    }

    const timer = setTimeout(() => {
      adReady = true;
      if (typeof (window as any).adsbygoogle !== 'undefined') {
        try {
          ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
        } catch (e) {
          console.warn('Ad push failed', e);
        }
      }
    }, 1000);
    return () => clearTimeout(timer);
  });
</script>

{#if AD_CONFIG.isConfigured}
  <div class="ad-slot {className}" class:loaded={adReady}>
    <ins
      class="adsbygoogle"
      style="display:block;{inlineStyle}"
      data-ad-client={AD_CONFIG.publisherId}
      data-ad-slot={slot}
      data-ad-format={format}
      data-full-width-responsive="true"
    ></ins>
  </div>
{:else}
  <div class="ad-placeholder {className}">Ad</div>
{/if}

<style>
  .ad-slot {
    min-height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .ad-slot:not(.loaded) {
    background: #1a1a1a;
    border: 1px dashed #333;
    border-radius: 10px;
    color: #444;
    font-size: 12px;
    font-weight: 500;
    letter-spacing: 0.3px;
  }

  .ad-slot:not(.loaded)::after {
    content: 'Loading...';
  }

  .ad-placeholder {
    background: #1a1a1a;
    border: 1px dashed #333;
    border-radius: 10px;
    color: #444;
    font-size: 12px;
    font-weight: 500;
    letter-spacing: 0.3px;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 60px;
  }
</style>
