import { createContext, useContext, useState } from "react"

const RContext = createContext()

export function Provider({ store, children }) {
    const data = store.getState();
    const dispatch = store.dispatch;
    return <RContext.Provider value={{ data, dispatch }}>
        {children}
    </RContext.Provider>
}

export function useDispatch() {
    const { dispatch } = useContext(RContext)
    return dispatch;
}

export function useSelector(selector) {
    const { data } = useContext(RContext)
    return selector(data);
}

export function useRedux(reducer) {
    
    const initialState = {}
    for (const key in reducer) {
        if (Object.prototype.hasOwnProperty.call(reducer, key)) {
            const { state: sliceState } = reducer[key](undefined, { type: "@@INIT" });
            initialState[key] = sliceState;
        }
    }

    const [currentState] = useState(initialState)
    const [_, refresh] = useState()

    return {
        getState: () => currentState,
        dispatch: (action) => {
            for (const key in reducer) {
                if (Object.prototype.hasOwnProperty.call(reducer, key)) {
                    const sliceReducer = reducer[key];
                    const { state: newSliceState, modified } = sliceReducer(currentState[key], action);
                    if (modified) {
                        currentState[key] = newSliceState;
                        refresh(r => !r)
                        return;
                    }
                }
            }
        }

    }
}

export function createSlice({
    name,
    initialState,
    reducers
}) {
    const actions = {}
    for (const key in reducers) {
        if (Object.prototype.hasOwnProperty.call(reducers, key)) {
            const type = `${name}/${key}`;

            const action = (payload) => ({ type, payload });
            action.type = type;
            actions[key] = action;
        }
    }

    return {
        name,
        actions,
        reducer: (state = initialState, action) => {
            const type = action.type.split(`${name}/`)[1];
            if (reducers[type]) {
                reducers[type](state, action);
                return { state, modified: true };
            }

            return { state }
        },
        getInitialState: () => initialState,
    }
}
