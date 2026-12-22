import { JsonFormattedCodeView } from "./json-code-view.component";
import {
  JsonFormatterHeader,
  JsonFormatterStatusBadge,
  JsonFormatterToolbar,
} from "./json-formatter-header.component";
import {
  JsonFormatterProvider,
  LocalJsonFormatterProvider,
} from "./json-formatter.provider";
import {
  JsonFormatterFrame,
  JsonFormatterPane,
  JsonFormatterResizeHandle,
  JsonFormatterWorkspace,
} from "./json-formatter-workspace.component";
import { JsonInputPane } from "./json-input-pane.component";
import { JsonOutputPane, JsonStatsBar } from "./json-output-pane.component";
import { JsonTreeView } from "./json-tree-view.component";

export const JsonFormatter = {
  Provider: JsonFormatterProvider,
  LocalProvider: LocalJsonFormatterProvider,
  Frame: JsonFormatterFrame,
  Header: JsonFormatterHeader,
  StatusBadge: JsonFormatterStatusBadge,
  Toolbar: JsonFormatterToolbar,
  Workspace: JsonFormatterWorkspace,
  Pane: JsonFormatterPane,
  ResizeHandle: JsonFormatterResizeHandle,
  InputPane: JsonInputPane,
  OutputPane: JsonOutputPane,
  CodeView: JsonFormattedCodeView,
  TreeView: JsonTreeView,
  StatsBar: JsonStatsBar,
};
