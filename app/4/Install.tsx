"use client";

import { Fragment } from "react";
import { facts } from "@/lib/shared/facts";
import { useCopy } from "@/lib/shared/useCopy";
import s from "./four.module.css";

export function CopyCommand() {
  const { state, copy } = useCopy(facts.curl);
  return (
    <div className={s.command}>
      <code>
        {facts.curl.split(/(?<=\w\/)/).map((part) => (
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
