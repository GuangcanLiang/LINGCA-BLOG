import type { ComponentPropsWithoutRef } from "react";

export const mdxComponents = {
  a: (props: ComponentPropsWithoutRef<"a">) => {
    const external = props.href?.startsWith("http");
    return <a {...props} rel={external ? "noreferrer" : undefined} target={external ? "_blank" : undefined} />;
  },
};
