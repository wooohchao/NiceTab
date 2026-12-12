import { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import {
  getSiteIconState,
  watchSiteIconState,
  getMatchingIconRule,
  getPageOriginalIcon,
  emptySiteIconState,
  type SiteIconState,
} from '~/entrypoints/common/siteIcons';
import { classNames } from '~/entrypoints/common/utils/common';
import {
  defaultFaviconUrl,
  getFaviconUrl,
  getInitialFaviconUrl,
} from '~/entrypoints/common/utils/favicon';

const StyledFaviconBox = styled.div<{ $size?: number }>`
  flex: 0 0 ${props => props.$size}px;
  width: ${props => props.$size}px;
  height: ${props => props.$size}px;
  .img-favicon,
  .favicon-placeholder {
    width: 100%;
    height: 100%;
  }
`;

const StyledFavicon = styled.img`
  &.loading {
    display: none;
  }
`;

export default function Favicon({
  pageUrl,
  favIconUrl,
  size = 16,
  backdrop = false,
}: {
  pageUrl: string;
  favIconUrl?: string;
  size?: number;
  backdrop?: boolean;
}) {
  const [iconState, setIconState] = useState<SiteIconState>();
  useEffect(() => {
    let mounted = true;
    const update = (state: SiteIconState) => {
      if (mounted) setIconState(state);
    };
    const unwatch = watchSiteIconState(update);
    void getSiteIconState()
      .then(update)
      .catch(() => update(emptySiteIconState()));
    return () => {
      mounted = false;
      unwatch();
    };
  }, []);
  const customIcon =
    iconState && getMatchingIconRule(iconState.rules, pageUrl)?.iconDataUrl;
  const originalIcon = iconState
    ? getPageOriginalIcon(pageUrl, favIconUrl, iconState)
    : favIconUrl;
  const [loading, setLoading] = useState(true);
  const [image, setImage] = useState({ url: '', requestId: 0 });
  const requestIdRef = useRef(0);
  const failedUrlsRef = useRef(new Set<string>());

  const onLoad = () => {
    if (image.requestId === requestIdRef.current) setLoading(false);
  };

  const onError = async () => {
    // console.log(`onError--${pageUrl}`);
    const requestId = image.requestId;
    if (requestId !== requestIdRef.current) return;
    if (image.url === defaultFaviconUrl || image.url === customIcon) {
      setLoading(false);
      return;
    }
    // 同一地址的重复 error 不启动并行恢复；后续候选失败时继续回退。
    if (failedUrlsRef.current.has(image.url)) return;
    const knownFailedUrl =
      originalIcon && failedUrlsRef.current.has(originalIcon) ? originalIcon : undefined;
    failedUrlsRef.current.add(image.url);
    setLoading(true);
    const url = await getFaviconUrl(
      pageUrl,
      32,
      [...failedUrlsRef.current],
      knownFailedUrl,
    );
    if (requestId !== requestIdRef.current) return;
    if (failedUrlsRef.current.has(url)) {
      setImage({ url: defaultFaviconUrl, requestId });
      setLoading(false);
      return;
    }
    setImage({ url, requestId });
  };

  useEffect(() => {
    if (!iconState) return;
    const requestId = ++requestIdRef.current;
    failedUrlsRef.current = new Set();
    setLoading(true);
    setImage({ url: '', requestId });

    const init = async () => {
      if (!pageUrl?.trim?.()) {
        setImage({ url: defaultFaviconUrl, requestId });
        setLoading(false);
        return;
      }
      const url =
        customIcon ||
        (originalIcon
          ? await getInitialFaviconUrl(pageUrl, originalIcon)
          : await getFaviconUrl(pageUrl));
      if (requestId !== requestIdRef.current) return;
      if (!customIcon && originalIcon && url !== originalIcon)
        failedUrlsRef.current.add(originalIcon);
      setImage({ url, requestId });
    };
    void init();
    return () => {
      requestIdRef.current += 1;
    };
  }, [pageUrl, originalIcon, customIcon, !!iconState]);

  return (
    <StyledFaviconBox className="favicon-box" $size={size}>
      {backdrop && image.url && !loading && (
        <img
          className="favicon-backdrop"
          src={image.url}
          alt=""
          aria-hidden="true"
          draggable={false}
        />
      )}
      {image.url && (
        <StyledFavicon
          key={`${image.requestId}:${image.url}`}
          className={classNames('img-favicon', loading && 'loading')}
          src={image.url}
          onLoad={onLoad}
          onError={onError}
        />
      )}
      {loading && (
        <img
          className="favicon-placeholder"
          src={defaultFaviconUrl}
          alt=""
          aria-hidden="true"
          draggable={false}
        />
      )}
    </StyledFaviconBox>
  );
}
