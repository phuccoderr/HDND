import {
  ConverterDropzone,
  ConverterFrame,
  ConverterHeader,
  ConverterHistoryCard,
  ConverterOptionsBody,
  ConverterOptionsCard,
  ConverterOptionsFooter,
  ConverterSubmitButton,
  ConverterWorkspace,
} from "./converter-ui.component";
import {
  ConverterProvider,
  LocalConverterProvider,
} from "./converter.provider";

export const Converter = {
  Provider: ConverterProvider,
  LocalProvider: LocalConverterProvider,
  Frame: ConverterFrame,
  Header: ConverterHeader,
  Workspace: ConverterWorkspace,
  Dropzone: ConverterDropzone,
  OptionsCard: ConverterOptionsCard,
  OptionsBody: ConverterOptionsBody,
  OptionsFooter: ConverterOptionsFooter,
  SubmitButton: ConverterSubmitButton,
  History: ConverterHistoryCard,
};
