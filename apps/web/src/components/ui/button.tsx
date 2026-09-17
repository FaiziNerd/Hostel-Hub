import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary !text-white hover:bg-[color-mix(in_srgb,var(--primary)_88%,#000)] hover:!text-white rounded-full h-11 min-h-11 px-5 font-medium",
        outline:
          "border-border bg-background !text-foreground shadow-[var(--shadow-border)] hover:bg-muted hover:!text-foreground rounded-full h-11 min-h-11",
        secondary:
          "bg-secondary !text-secondary-foreground shadow-[var(--shadow-border)] hover:bg-muted rounded-full",
        ghost:
          "bg-secondary !text-foreground shadow-[var(--shadow-border)] hover:bg-white rounded-full h-11 min-h-11 px-5 font-medium",
        destructive:
          "bg-destructive !text-white hover:bg-[color-mix(in_srgb,var(--destructive)_88%,#000)] rounded-full",
        link: "!text-primary underline-offset-4 hover:underline",
        inverse:
          "bg-white !text-[var(--color-ink)] shadow-[var(--shadow-border)] hover:bg-[var(--color-canvas)] rounded-full h-11 min-h-11 px-5 font-medium",
        "on-dark":
          "bg-transparent !text-white shadow-[0_0_0_1px_oklch(1_0_0_/0.65)] hover:bg-white hover:!text-[var(--color-ink)] rounded-full h-11 min-h-11 px-5 font-medium",
      },
      size: {
        default:
          "h-11 gap-1.5 px-5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-8 gap-1 rounded-full px-3 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-9 gap-1 rounded-full px-4 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-12 gap-1.5 px-6 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8 rounded-full",
        "icon-xs":
          "size-6 rounded-full in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-full in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-9 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
