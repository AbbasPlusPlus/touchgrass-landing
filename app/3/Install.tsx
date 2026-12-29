"use client";

import { Fragment } from "react";
import { facts } from "@/lib/shared/facts";
import { useCopy } from "@/lib/shared/useCopy";
import s from "./three.module.css";

export function CopyCommand() {
  const { state, copy } = useCopy(facts.curl);
  return (
    <div className={s.command}>
      <code>
        <span aria-hidden="true">$ </span>
        {facts.curl.split(/(?<=\w\/)/).map((part) => (
          <Fragment key={part}>
            {part}
            <wbr />
          </Fragment>
        ))}
      </code>
      <button type="button" onClick={copy}>
        {state === "copied" ? "copied" : state === "failed" ? "couldn’t copy" : "copy"}
      </button>
      <span className="sr-only" role="status">
        {state === "copied" && "Command copied"}
        {state === "failed" && "Could not copy. Select the command and copy it by hand."}
      </span>
    </div>
  );
}
