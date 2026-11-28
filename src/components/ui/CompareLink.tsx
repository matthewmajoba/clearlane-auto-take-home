"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { withAttribution } from "@/lib/attribution";
import { useAttribution } from "@/lib/client/attributionStore";

export const COMPARE_PATH = "/compare";

type CompareLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  /** Optional hash or extra query, e.g. "#start". Defaults to the landing page. */
  href?: string;
};

/**
 * Every link into the comparison flow goes through this component so
 * utm_source, utm_campaign and click_id are carried along, whether they're in
 * the current URL or were captured earlier in the session.
 */
export function CompareLink({ href = COMPARE_PATH, ...rest }: CompareLinkProps) {
  const attribution = useAttribution();
  return <Link href={withAttribution(href, attribution)} data-compare-link="" {...rest} />;
}
