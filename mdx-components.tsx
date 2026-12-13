import type { MDXComponents } from 'mdx/types';
import { guideComponents } from '@/components/guides/mdx-components';

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return { ...guideComponents, ...components };
}
