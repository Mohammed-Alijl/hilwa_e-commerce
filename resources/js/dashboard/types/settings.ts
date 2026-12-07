export type SettingRow = {
    id: number;
    display_name: string;
    namespace: string;
    key: string;
    value: string | null;
    type: string;
};

export type SettingsIndexProps = {
    settings: SettingRow[];
    types: string[];
};

export type SettingFormData = {
    display_name: string;
    namespace: string;
    key: string;
    type: string;
    value: string;
    boolean_value: boolean;
};

export type SettingsFormProps = {
    types: string[];
    setting?: SettingRow;
};

export type SettingsShowProps = {
    setting: SettingRow;
};
