/** A setting row shown in the index table. */
export type SettingRow = {
    id: number;
    displayName: string;
    namespace: string;
    key: string;
    value: string | null;
    type: string;
};

/** Props for the settings index page. */
export type SettingsIndexProps = {
    settings: SettingRow[];
    zipCodes: { id: number; zipCode: string }[];
    types: string[];
};

/** Setting form data (create/edit). */
export type SettingFormData = {
    displayName: string;
    namespace: string;
    key: string;
    type: string;
    value: string;
    booleanValue: boolean;
};

/** Props for the settings create form. */
export type SettingsFormProps = {
    types: string[];
    setting?: SettingRow;
};

/** Props for the settings show page. */
export type SettingsShowProps = {
    setting: SettingRow;
    types: string[];
};
