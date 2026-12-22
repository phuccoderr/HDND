import { JsonFormatter } from "./components/json-formatter.compound";

export default function JsonFormatPage() {
  return (
    <JsonFormatter.LocalProvider>
      <JsonFormatter.Frame>
        <JsonFormatter.Header />
        <JsonFormatter.Workspace>
          <JsonFormatter.Pane id="json-input" defaultSize="50%" minSize="28%">
            <JsonFormatter.InputPane />
          </JsonFormatter.Pane>
          <JsonFormatter.ResizeHandle />
          <JsonFormatter.Pane id="json-output" defaultSize="50%" minSize="28%">
            <JsonFormatter.OutputPane />
          </JsonFormatter.Pane>
        </JsonFormatter.Workspace>
      </JsonFormatter.Frame>
    </JsonFormatter.LocalProvider>
  );
}
