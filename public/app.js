import { Gantt, AI } from '@bryntum/gantt-enterprise';
import { OpenAIPlugin } from '@bryntum/core-enterprise';

// Add "Auto read aloud responses" toggle to the AI settings panel
const _onSettingsPanelCreation = AI.prototype.onSettingsPanelCreation;
AI.prototype.onSettingsPanelCreation = function(config) {
    return {
        ...(_onSettingsPanelCreation?.call(this, config) ?? {}),
        readAloud : {
            type       : 'slidetoggle',
            label      : 'Auto read aloud responses',
            checked    : userSettings.autoReadAloud !== false,
            weight     : 450,
            toggleable : true,
            onAction   : ({ source }) => {
                this.audioController.autoReadAloud = source.checked;
                userSettings.autoReadAloud = source.checked;
                localStorage.setItem(userSettingsKey, JSON.stringify(userSettings));
            }
        }
    };
};

const
    userSettingsKey = 'ai-user-settings',
    savedUserSettings = localStorage.getItem(userSettingsKey),
    userSettings = savedUserSettings ? JSON.parse(savedUserSettings) : {};
    
const gantt = new Gantt({
    appendTo           : 'container',
    dependencyIdField  : 'sequenceNumber',
    rowHeight          : 50,
    tickSize           : 40,
    barMargin          : 10,
    resourceImagePath  : '/resources/users/',
    columnLines        : false,
    rowLines           : false,
    eventColor         : 'blue',
    startDate          : new Date(2026, 0, 9),
    transitionDuration : 400,
    zoomOnMouseWheel   : false,

    viewPreset : {
        base           : 'weekAndDayLetter',
        columnLinesFor : 1,
        headers        : [
            {
                unit       : 'week',
                align      : 'start',
                dateFormat : '{W}W MMM YYYY'
            },
            {
                unit       : 'day',
                dateFormat : 'DD'
            },
            {
                unit       : 'day',
                dateFormat : 'ddd'
            }
        ]
    },

    project : {
        autoSetConstraints : true,
        autoLoad           : true,
        loadUrl            : 'data/data.json'
    },

    features : {
        ai : {
            promptUrl       : '/api/prompt',
            textToSpeechUrl : '/api/texttospeech',
            transcribeUrl   : '/api/transcribe',
            feedbackUrl     : '/api/feedback',
            model           : 'gpt-4.1',
            apiPlugin       : OpenAIPlugin,
            userSettings    : { ...userSettings },
            availableApis   : fetch('/api/getapis').then(r => r.json().then(response => {
                return response.data.map(({ id, name }) => ({
                    id,
                    name,
                    apiPlugin : OpenAIPlugin
                }));
            })),
            chatButton : {
                toolTip   : 'Bryntum Copilot',
                appendTo  : 'container',
                chatPanel : {
                    drawer           : { autoCloseDelay : -1 },
                    title            : 'Bryntum Copilot',
                    intro            : { html : 'Hey there, I am Alan - your AI Assistant' },
                    avatar           : 'resources/avatar.webp',
                    showTimestamp    : true,
                    showReadAloud    : true,
                    showRecordButton : true,
                    showUndoButton   : true,
                    showRedoButton   : true,
                    width            : '30em'
                }
            },
            autoReadAloud : userSettings.autoReadAloud !== false,
            listeners : {
                // Use this event to save the user's AI settings
                userSettingsUpdate({ changes }) {
                    Object.assign(userSettings, changes);
                    localStorage.setItem(userSettingsKey, JSON.stringify(userSettings));
                }
            }
        },
    },

    columns : [
        {
            type     : 'name',
            text     : 'Task',
            width    : 320,
            renderer : ({ record }) => ({
                children : [
                    {
                        tag  : 'span',
                        text : `${record.wbsCode} ${record.name}`
                    },
                    record.children?.length > 0 ? {
                        class : 'b-child-count',
                        text  : record.children.length
                    } : null
                ]
            })
        },
        { type : 'percentdone', mode : 'circle', width : 100, align : 'center' },
        { type : 'resourceassignment', showAvatars : true, width : 200 },
        { type : 'duration', width : 110 },
    ],
});