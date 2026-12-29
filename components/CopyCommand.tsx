"use client";

import { Fragment } from "react";
import { site } from "@/lib/site";
import { useCopy } from "@/lib/useCopy";
import s from "@/app/page.module.css";

export function CopyCommand() {
  const { state, copy } = useCopy(site.curl);
  return (
    <div className={s.command}>
      <code>
        {site.curl.split(/(?<=\w\/)/).map((part) => (
          <Fragment key={part}>
            {part}
            <wbr />
          </Fragment>
        ))}
      </code>
      <button type="button" onClick={copy}>
        {state === "copied" ? "Copied" : state === "failed" ? "Select it" : "Copy"}
      </button>
      <span className="sr-only" role="status">
        {state === "copied" && "Command copied"}
        {state === "failed" && "Could not copy. Select the command and copy it by hand."}
      </span>
    </div>
  );
}
