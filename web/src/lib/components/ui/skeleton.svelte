<script>
  import { cn } from '#lib/utils'

  /** Skeleton — translated from shadcn/ui, using the project's shimmer keyframe. */
  let { class: className = '', ...rest } = $props()
</script>

<div class={cn('skeleton rounded-md', className)} aria-hidden="true" {...rest}></div>
